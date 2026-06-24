import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import Card from '../components/Card';
import Badge from '../components/Badge';
import { formatDate } from '../utils/helpers';
import { getSentimentEmoji } from '../utils/sentiment';

const CATEGORIES = ['Semua', 'Akademik', 'Dosen', 'Fasilitas', 'Keuangan', 'Organisasi', 'Kebijakan Kampus', 'Saran', 'Lainnya'];
const STATUSES = ['Semua', 'Terkirim', 'Diverifikasi MPM', 'Diteruskan', 'Ditindaklanjuti', 'Selesai', 'Ditolak'];
const PRIORITIES = ['Semua', 'Tinggi', 'Sedang', 'Rendah'];

export default function ManageAspirationScreen({ route, navigation }) {
  // Ambil filter awal dari parameter rute (jika ada, misal dari klik Dashboard)
  const initialFilter = route.params?.initialFilter || 'Semua';

  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState(initialFilter);
  const [selectedPriority, setSelectedPriority] = useState('Semua');
  
  // Show / Hide filter panel
  const [showFilters, setShowFilters] = useState(false);

  // Efek khusus untuk mengupdate status filter awal jika parameter berubah
  useEffect(() => {
    if (route.params?.initialFilter) {
      setSelectedStatus(route.params.initialFilter);
    }
  }, [route.params?.initialFilter]);

  // Load all reports realtime
  useEffect(() => {
    const q = query(
      collection(db, 'aspirations'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setReports(list);
      setFilteredReports(list);
      setLoading(false);
    }, (error) => {
      console.error("Error reading management reports:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Filter logic
  useEffect(() => {
    let filtered = reports;

    // Filter Kategori
    if (selectedCategory !== 'Semua') {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }

    // Filter Status (Spesial: 'Proses' berarti status aktif selain Selesai & Ditolak)
    if (selectedStatus === 'Proses') {
      filtered = filtered.filter(r => {
        const s = r.status?.toLowerCase();
        return s !== 'selesai' && s !== 'ditolak' && s !== 'terkirim';
      });
    } else if (selectedStatus !== 'Semua') {
      filtered = filtered.filter(r => r.status?.toLowerCase() === selectedStatus.toLowerCase());
    }

    // Filter Prioritas
    if (selectedPriority !== 'Semua') {
      filtered = filtered.filter(r => r.priority === selectedPriority);
    }

    // Search query
    if (search.trim() !== '') {
      const queryText = search.toLowerCase();
      filtered = filtered.filter(
        r => r.title?.toLowerCase().includes(queryText) || 
             r.ticketId?.toLowerCase().includes(queryText) ||
             r.description?.toLowerCase().includes(queryText) ||
             r.studentName?.toLowerCase().includes(queryText) ||
             r.studentNim?.toLowerCase().includes(queryText)
      );
    }

    setFilteredReports(filtered);
  }, [search, selectedCategory, selectedStatus, selectedPriority, reports]);

  const renderReportItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => navigation.navigate('DetailAspirasi', { id: item.id })}
      activeOpacity={0.9}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.ticketId}>{item.ticketId}</Text>
          <View style={styles.headerRight}>
            <Text style={{ fontSize: 16, marginRight: 6 }}>{getSentimentEmoji(item.sentiment)}</Text>
            <Badge label={item.status} />
          </View>
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
        
        {/* Identitas asli (Bisa dilihat MPM) */}
        <View style={styles.senderContainer}>
          <Ionicons name="person" size={12} color="#A78BFA" style={{ marginRight: 6 }} />
          <Text style={styles.senderText}>
            Pengirim: {item.studentName} ({item.studentNim}) {item.isAnonymous && <Text style={styles.anonymousTag}>(Anonim)</Text>}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Badge label={item.priority} />
            <View style={{ width: 8 }} />
            <View style={styles.categoryBadge}>
              <Ionicons name="pricetag-outline" size={11} color="#94A3B8" style={{ marginRight: 4 }} />
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
          </View>
          <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manajemen Aspirasi</Text>
        <TouchableOpacity 
          style={[styles.filterToggleBtn, showFilters && styles.filterToggleBtnActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="funnel" size={20} color={showFilters ? '#FFFFFF' : '#8B5CF6'} />
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="rgba(255, 255, 255, 0.4)" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Cari Judul / Tiket / NIM / Nama..."
          placeholderTextColor="rgba(255, 255, 255, 0.4)"
        />
        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearIcon}>
            <Ionicons name="close-circle" size={18} color="rgba(255, 255, 255, 0.4)" />
          </TouchableOpacity>
        )}
      </View>

      {/* Collapsible Filter Panel */}
      {showFilters && (
        <Card style={styles.filterPanel}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Status Filter */}
            <Text style={styles.filterTitle}>Status Laporan</Text>
            <View style={styles.filterRow}>
              {STATUSES.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.filterChip, selectedStatus === s && styles.filterChipActive]}
                  onPress={() => setSelectedStatus(s)}
                >
                  <Text style={[styles.filterChipText, selectedStatus === s && styles.filterChipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Priority Filter */}
            <Text style={styles.filterTitle}>Prioritas</Text>
            <View style={styles.filterRow}>
              {PRIORITIES.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[styles.filterChip, selectedPriority === p && styles.filterChipActive]}
                  onPress={() => setSelectedPriority(p)}
                >
                  <Text style={[styles.filterChipText, selectedPriority === p && styles.filterChipTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Category Filter */}
            <Text style={styles.filterTitle}>Kategori</Text>
            <View style={styles.filterRow}>
              {CATEGORIES.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.filterChip, selectedCategory === c && styles.filterChipActive]}
                  onPress={() => setSelectedCategory(c)}
                >
                  <Text style={[styles.filterChipText, selectedCategory === c && styles.filterChipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Reset Button */}
            <TouchableOpacity 
              style={styles.resetBtn}
              onPress={() => {
                setSelectedCategory('Semua');
                setSelectedStatus('Semua');
                setSelectedPriority('Semua');
                setSearch('');
              }}
            >
              <Text style={styles.resetBtnText}>Reset Semua Filter</Text>
            </TouchableOpacity>
          </ScrollView>
        </Card>
      )}

      {/* Active Filters Display */}
      {!showFilters && (selectedCategory !== 'Semua' || selectedStatus !== 'Semua' || selectedPriority !== 'Semua') && (
        <View style={styles.activeFiltersContainer}>
          <Text style={styles.activeFiltersLabel}>Filter Aktif: </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {selectedStatus !== 'Semua' && (
              <View style={styles.activeFilterBadge}>
                <Text style={styles.activeFilterText}>Status: {selectedStatus}</Text>
              </View>
            )}
            {selectedPriority !== 'Semua' && (
              <View style={styles.activeFilterBadge}>
                <Text style={styles.activeFilterText}>Prioritas: {selectedPriority}</Text>
              </View>
            )}
            {selectedCategory !== 'Semua' && (
              <View style={styles.activeFilterBadge}>
                <Text style={styles.activeFilterText}>Kategori: {selectedCategory}</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}

      {/* List content */}
      {loading ? (
        <ActivityIndicator size="large" color="#8B5CF6" style={{ marginTop: 40 }} />
      ) : filteredReports.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="search" size={48} color="rgba(255, 255, 255, 0.15)" />
          <Text style={styles.emptyText}>Tidak ditemukan laporan yang sesuai kriteria</Text>
        </Card>
      ) : (
        <FlatList
          data={filteredReports}
          renderItem={renderReportItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    flex: 1,
  },
  filterToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterToggleBtnActive: {
    backgroundColor: '#8B5CF6',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    height: '100%',
  },
  clearIcon: {
    padding: 4,
  },
  filterPanel: {
    maxHeight: 280,
    padding: 14,
    marginVertical: 4,
    marginBottom: 12,
  },
  filterTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 6,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.02)',
  },
  filterChipActive: {
    backgroundColor: '#8B5CF6',
  },
  filterChipText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  resetBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  resetBtnText: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: '700',
  },
  activeFiltersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  activeFiltersLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  activeFilterBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  activeFilterText: {
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '600',
  },
  card: {
    marginVertical: 6,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ticketId: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  desc: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  senderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    padding: 6,
    borderRadius: 6,
  },
  senderText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },
  anonymousTag: {
    color: '#FCD34D',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 10,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  dateText: {
    color: '#64748B',
    fontSize: 11,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
});
