import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  TextInput 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Badge from '../components/Badge';
import { formatDate } from '../utils/helpers';
import { getSentimentEmoji } from '../utils/sentiment';

const CATEGORIES = ['Semua', 'Akademik', 'Dosen', 'Fasilitas', 'Keuangan', 'Organisasi', 'Kebijakan Kampus', 'Saran', 'Lainnya'];

export default function AspirationHistoryScreen({ navigation }) {
  const { userData } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useEffect(() => {
    if (!userData?.uid) return;

    const q = query(
      collection(db, 'aspirations'),
      where('studentId', '==', userData.uid),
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
      console.error("Error reading aspiration history:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [userData]);

  // Handle Search & Filter Kategori
  useEffect(() => {
    let filtered = reports;

    if (selectedCategory !== 'Semua') {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }

    if (search.trim() !== '') {
      const queryText = search.toLowerCase();
      filtered = filtered.filter(
        r => r.title?.toLowerCase().includes(queryText) || 
             r.ticketId?.toLowerCase().includes(queryText) ||
             r.description?.toLowerCase().includes(queryText)
      );
    }

    setFilteredReports(filtered);
  }, [search, selectedCategory, reports]);

  const renderReportItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => navigation.navigate('DetailAspirasi', { id: item.id })}
      activeOpacity={0.9}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.ticketId}>{item.ticketId}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontSize: 16, marginRight: 8 }}>{getSentimentEmoji(item.sentiment)}</Text>
            <Badge label={item.status} />
          </View>
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.footerBadge}>
            <Ionicons name="pricetag-outline" size={12} color="#94A3B8" style={{ marginRight: 4 }} />
            <Text style={styles.footerBadgeText}>{item.category}</Text>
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
        <Text style={styles.headerTitle}>Riwayat Laporan</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="rgba(255, 255, 255, 0.4)" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Cari Judul / Nomor Tiket / Deskripsi..."
          placeholderTextColor="rgba(255, 255, 255, 0.4)"
        />
        {search !== '' && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearIcon}>
            <Ionicons name="close-circle" size={18} color="rgba(255, 255, 255, 0.4)" />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Horizontal Filter List */}
      <View style={styles.categoryContainer}>
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const isSelected = selectedCategory === item;
            return (
              <TouchableOpacity
                style={[styles.categoryTab, isSelected && styles.categoryTabSelected]}
                onPress={() => setSelectedCategory(item)}
              >
                <Text style={[styles.categoryTabText, isSelected && styles.categoryTabTextSelected]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 10 }}
        />
      </View>

      {/* List content */}
      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
      ) : filteredReports.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="search" size={48} color="rgba(255, 255, 255, 0.15)" />
          <Text style={styles.emptyText}>Tidak ditemukan laporan yang sesuai</Text>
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
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    marginBottom: 16,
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
  categoryContainer: {
    marginBottom: 12,
  },
  categoryTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  categoryTabSelected: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  categoryTabText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTabTextSelected: {
    color: '#FFFFFF',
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
    fontSize: 13,
    fontWeight: '700',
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
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 10,
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerBadgeText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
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
