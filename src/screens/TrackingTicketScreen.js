import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  ScrollView,
  Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Timeline from '../components/Timeline';
import Button from '../components/Button';
import { formatDate } from '../utils/helpers';
import { getSentimentEmoji } from '../utils/sentiment';

export default function TrackingTicketScreen({ navigation }) {
  const { user } = useAuth();
  const [ticketIdInput, setTicketIdInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aspiration, setAspiration] = useState(null);
  const [progressHistory, setProgressHistory] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    const searchVal = ticketIdInput.trim();
    if (!searchVal) {
      Alert.alert('Eror', 'Masukkan nomor tiket terlebih dahulu');
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setAspiration(null);
    setProgressHistory([]);
    setSearched(true);

    try {
      // 1. Query Aspiration
      const qAspiration = query(
        collection(db, 'aspirations'),
        where('ticketId', '==', searchVal)
      );
      
      const snapAspiration = await getDocs(qAspiration);
      
      if (snapAspiration.empty) {
        Alert.alert('Hasil Pencarian', 'Tiket tidak ditemukan. Periksa kembali penulisan nomor tiket Anda.');
        setLoading(false);
        return;
      }

      // Ambil doc pertama
      const docSnap = snapAspiration.docs[0];
      const aspData = { id: docSnap.id, ...docSnap.data() };
      setAspiration(aspData);

      // 2. Query Progress History
      const qHistory = query(
        collection(db, 'progress_history'),
        where('aspirationId', '==', docSnap.id),
        orderBy('createdAt', 'asc')
      );
      const snapHistory = await getDocs(qHistory);
      
      const histList = [];
      snapHistory.forEach(d => histList.push({ id: d.id, ...d.data() }));
      setProgressHistory(histList);

    } catch (err) {
      console.error(err);
      Alert.alert('Eror', 'Gagal memuat status tiket');
    } finally {
      setLoading(false);
    }
  };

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
        <Text style={styles.headerTitle}>Lacak Tiket</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Search Card */}
        <Card style={styles.searchCard}>
          <Text style={styles.searchTitle}>Pantau Progress Laporan</Text>
          <Text style={styles.searchSubtitle}>Masukkan kode tiket unik Anda untuk melacak penyelesaian secara realtime.</Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={ticketIdInput}
              onChangeText={setTicketIdInput}
              placeholder="Contoh: TRK-2026-001"
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <TouchableOpacity 
              style={styles.searchBtn} 
              onPress={handleSearch}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="search" size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        </Card>

        {/* Search Results */}
        {loading ? (
          <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
        ) : aspiration ? (
          <View style={styles.resultContainer}>
            {/* Status Card */}
            <Card style={styles.resultCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.resultTicketId}>{aspiration.ticketId}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 16, marginRight: 6 }}>{getSentimentEmoji(aspiration.sentiment)}</Text>
                  <Badge label={aspiration.status} />
                </View>
              </View>

              <Text style={styles.resultTitle}>{aspiration.title}</Text>
              
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Kategori: </Text>
                <Text style={styles.metaValue}>{aspiration.category}</Text>
              </View>

              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Tanggal Masuk: </Text>
                <Text style={styles.metaValue}>{formatDate(aspiration.createdAt)}</Text>
              </View>
            </Card>

            {/* Timeline Progress */}
            <Card style={styles.timelineCard}>
              <Text style={styles.timelineTitle}>Perkembangan Tiket</Text>
              <Timeline currentStatus={aspiration.status} history={progressHistory} />
            </Card>

            {/* Link to details (Hanya jika login) */}
            {user ? (
              <Button 
                title="Lihat Detail & Tanggapan Lengkap" 
                onPress={() => navigation.navigate('DetailAspirasi', { id: aspiration.id })}
                style={styles.detailsBtn}
              />
            ) : (
              <View style={styles.loginBanner}>
                <Ionicons name="information-circle-outline" size={16} color="#6C63FF" style={{ marginRight: 6 }} />
                <Text style={styles.loginBannerText}>
                  Masuk akun untuk memberikan tanggapan atau mendukung aspirasi ini.
                </Text>
              </View>
            )}
          </View>
        ) : searched && (
          <Card style={styles.noResultCard}>
            <Ionicons name="warning-outline" size={40} color="#F59E0B" />
            <Text style={styles.noResultText}>Masukkan tiket lain atau verifikasi format penulisan.</Text>
          </Card>
        )}
        
        <View style={{ height: 40 }} />
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  searchCard: {
    padding: 20,
    marginBottom: 16,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  searchSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingLeft: 16,
    height: 52,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  searchBtn: {
    width: 52,
    height: '100%',
    backgroundColor: '#6C63FF',
    borderTopRightRadius: 11,
    borderBottomRightRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultContainer: {
    marginTop: 8,
  },
  resultCard: {
    padding: 16,
    marginVertical: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultTicketId: {
    color: '#A78BFA',
    fontSize: 14,
    fontWeight: '800',
  },
  resultTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    marginVertical: 2,
  },
  metaLabel: {
    color: '#64748B',
    fontSize: 13,
  },
  metaValue: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  timelineCard: {
    padding: 16,
    marginVertical: 12,
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  detailsBtn: {
    marginTop: 8,
  },
  loginBanner: {
    flexDirection: 'row',
    backgroundColor: 'rgba(108, 99, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.1)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loginBannerText: {
    color: '#A5B4FC',
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  noResultCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 20,
  },
  noResultText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
  },
});
