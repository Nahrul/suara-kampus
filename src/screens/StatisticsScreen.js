import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import Card from '../components/Card';
import CustomChart from '../components/CustomChart';

const CATEGORY_COLORS = {
  'Akademik': '#3B82F6',
  'Dosen': '#EC4899',
  'Fasilitas': '#10B981',
  'Keuangan': '#F59E0B',
  'Organisasi': '#8B5CF6',
  'Kebijakan Kampus': '#6366F1',
  'Saran': '#06B6D4',
  'Lainnya': '#6B7280'
};

export default function StatisticsScreen() {
  const [loading, setLoading] = useState(true);
  const [categoryData, setCategoryData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    // Listener realtime untuk semua laporan aspirasi
    const unsubscribe = onSnapshot(collection(db, 'aspirations'), (snapshot) => {
      const catsMap = {};
      let selesai = 0;
      let diproses = 0;
      let ditolak = 0;
      let count = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        count++;

        // 1. Hitung per Kategori
        const cat = data.category || 'Lainnya';
        catsMap[cat] = (catsMap[cat] || 0) + 1;

        // 2. Hitung per Status
        const status = data.status?.toLowerCase();
        if (status === 'selesai') {
          selesai++;
        } else if (status === 'ditolak') {
          ditolak++;
        } else {
          // Terkirim, Diverifikasi MPM, Diteruskan, Ditindaklanjuti
          diproses++;
        }
      });

      // Format data untuk Category Bar Chart
      const categoryList = Object.keys(catsMap).map(catName => ({
        label: catName,
        value: catsMap[catName],
        color: CATEGORY_COLORS[catName] || '#8B5CF6'
      })).sort((a, b) => b.value - a.value); // Urutkan terbanyak

      // Format data untuk Status Blocks
      const statusList = [
        { label: 'Selesai Diproses', value: selesai, color: '#10B981', subtitle: 'Laporan sukses ditangani' },
        { label: 'Sedang Diproses', value: diproses, color: '#F59E0B', subtitle: 'Laporan aktif dimoderasi' },
        { label: 'Ditolak / Diarsipkan', value: ditolak, color: '#EF4444', subtitle: 'Laporan tidak valid' }
      ];

      setTotalCount(count);
      setCategoryData(categoryList);
      setStatusData(statusList);
      setLoading(false);
    }, (error) => {
      console.error("Error generating stats:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="bar-chart" size={28} color="#8B5CF6" style={{ marginRight: 8 }} />
        <Text style={styles.headerTitle}>Statistik Penanganan</Text>
      </View>
      <Text style={styles.subtitle}>
        Analisis sebaran laporan aspirasi mahasiswa berdasarkan kategori dan status penyelesaian.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
      ) : (
        <View style={styles.content}>
          {/* Overview Card */}
          <Card style={styles.overviewCard}>
            <Text style={styles.overviewLabel}>Total Aspirasi Masuk</Text>
            <Text style={styles.overviewNumber}>{totalCount}</Text>
            <Text style={styles.overviewDesc}>Seluruh laporan masuk dari mahasiswa sejak awal sistem berjalan.</Text>
          </Card>

          {/* Status Breakdown */}
          <Text style={styles.sectionTitle}>Status Perkembangan</Text>
          <CustomChart data={statusData} type="status" />

          {/* Category Breakdown */}
          <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Sebaran Per Kategori</Text>
          <Card style={styles.chartCard}>
            <CustomChart data={categoryData} type="bar" />
          </Card>
        </View>
      )}
      
      {/* Spacer */}
      <View style={{ height: 40 }} />
    </ScrollView>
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
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 20,
  },
  content: {
    flex: 1,
  },
  overviewCard: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.05)',
    borderColor: 'rgba(108, 99, 255, 0.15)',
  },
  overviewLabel: {
    color: '#A5B4FC',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  overviewNumber: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    marginVertical: 4,
  },
  overviewDesc: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  chartCard: {
    padding: 16,
    marginBottom: 20,
  },
});
