import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  FlatList, 
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Badge from '../components/Badge';
import { formatDate } from '../utils/helpers';
import { getSentimentEmoji } from '../utils/sentiment';

export default function HomeScreen({ navigation }) {
  const { userData } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    processing: 0,
    completed: 0,
    rejected: 0
  });

  useEffect(() => {
    if (!userData?.uid) return;

    // Query semua aspirasi milik mahasiswa ini (diurutkan berdasarkan tanggal terbaru)
    const q = query(
      collection(db, 'aspirations'),
      where('studentId', '==', userData.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      let total = 0;
      let processing = 0;
      let completed = 0;
      let rejected = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        const reportItem = { id: doc.id, ...data };
        list.push(reportItem);

        total++;
        const status = data.status?.toLowerCase();
        if (status === 'selesai') {
          completed++;
        } else if (status === 'ditolak') {
          rejected++;
        } else {
          // Status: Terkirim, Diverifikasi MPM, Diteruskan, Ditindaklanjuti
          processing++;
        }
      });

      setReports(list);
      setStats({ total, processing, completed, rejected });
      setLoading(false);
    }, (error) => {
      console.error("Error reading aspirations:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [userData]);

  const renderReportItem = ({ item }) => {
    return (
      <TouchableOpacity 
        onPress={() => navigation.navigate('DetailAspirasi', { id: item.id })}
        activeOpacity={0.9}
      >
        <Card style={styles.reportCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.ticketId}>{item.ticketId}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 16, marginRight: 8 }}>{getSentimentEmoji(item.sentiment)}</Text>
              <Badge label={item.status} />
            </View>
          </View>
          
          <Text style={styles.reportTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.reportDesc} numberOfLines={2}>{item.description}</Text>
          
          <View style={styles.cardFooter}>
            <View style={styles.categoryBadge}>
              <Ionicons name="pricetag-outline" size={12} color="#94A3B8" style={{ marginRight: 4 }} />
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Selamat Datang,</Text>
          <Text style={styles.nameText}>{userData?.name || 'Mahasiswa'}</Text>
          <Text style={styles.nimText}>NIM: {userData?.nim || '-'}</Text>
        </View>
        <TouchableOpacity 
          style={styles.profileBtn}
          onPress={() => navigation.navigate('ProfilTab')}
        >
          <Ionicons name="person-circle-outline" size={40} color="#8B5CF6" />
        </TouchableOpacity>
      </View>

      {/* Quick Action Banner */}
      <TouchableOpacity 
        style={styles.createBanner}
        onPress={() => navigation.navigate('CreateAspiration')}
        activeOpacity={0.9}
      >
        <View style={styles.bannerContent}>
          <Text style={styles.bannerTitle}>Ada Keluhan / Aspirasi?</Text>
          <Text style={styles.bannerSubtitle}>Sampaikan secara aman dan rahasia disini</Text>
        </View>
        <View style={styles.bannerIcon}>
          <Ionicons name="add-circle" size={44} color="#FFFFFF" />
        </View>
      </TouchableOpacity>

      {/* Dashboard Stats */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Dashboard Laporan Saya</Text>
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Ionicons name="document-text" size={24} color="#6C63FF" />
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Laporan</Text>
          </Card>
          
          <Card style={styles.statCard}>
            <Ionicons name="reload" size={24} color="#F59E0B" />
            <Text style={styles.statNumber}>{stats.processing}</Text>
            <Text style={styles.statLabel}>Diproses</Text>
          </Card>

          <Card style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.statNumber}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Selesai</Text>
          </Card>

          <Card style={styles.statCard}>
            <Ionicons name="close-circle" size={24} color="#EF4444" />
            <Text style={styles.statNumber}>{stats.rejected}</Text>
            <Text style={styles.statLabel}>Ditolak</Text>
          </Card>
        </View>
      </View>

      {/* Quick Menu */}
      <View style={styles.menuSection}>
        <Card style={styles.menuCard}>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('TrackingTicket')}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: 'rgba(108, 99, 255, 0.1)' }]}>
              <Ionicons name="search" size={22} color="#6C63FF" />
            </View>
            <Text style={styles.menuText}>Lacak Tiket</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('RiwayatAspirasi')}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
              <Ionicons name="time" size={22} color="#10B981" />
            </View>
            <Text style={styles.menuText}>Riwayat Laporan</Text>
          </TouchableOpacity>
        </Card>
      </View>

      {/* Recent Reports */}
      <View style={styles.listSection}>
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Laporan Terbaru Anda</Text>
          <TouchableOpacity onPress={() => navigation.navigate('RiwayatAspirasi')}>
            <Text style={styles.seeAllText}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#6C63FF" style={{ marginVertical: 30 }} />
        ) : reports.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="file-tray-outline" size={48} color="rgba(255, 255, 255, 0.2)" />
            <Text style={styles.emptyText}>Belum ada laporan yang Anda ajukan</Text>
            <TouchableOpacity 
              style={styles.emptyBtn}
              onPress={() => navigation.navigate('CreateAspiration')}
            >
              <Text style={styles.emptyBtnText}>Kirim Laporan Pertama</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          <FlatList
            data={reports.slice(0, 3)} // Tampilkan 3 terbaru saja
            renderItem={renderReportItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={{ paddingBottom: 30 }}
          />
        )}
      </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  welcomeText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  nameText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  nimText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  profileBtn: {
    padding: 4,
  },
  createBanner: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  bannerContent: {
    flex: 1,
    marginRight: 10,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  bannerSubtitle: {
    color: '#E0E7FF',
    fontSize: 12,
    marginTop: 4,
  },
  bannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 4,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
  },
  menuSection: {
    marginBottom: 24,
  },
  menuCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 14,
    marginVertical: 0,
  },
  menuItem: {
    alignItems: 'center',
    flex: 1,
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  menuText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
  listSection: {
    marginBottom: 40,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllText: {
    color: '#8B5CF6',
    fontSize: 14,
    fontWeight: '600',
  },
  reportCard: {
    marginVertical: 6,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ticketId: {
    color: '#A78BFA',
    fontSize: 13,
    fontWeight: '700',
  },
  reportTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  reportDesc: {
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
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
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
    paddingVertical: 32,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyBtn: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#6C63FF',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
});
