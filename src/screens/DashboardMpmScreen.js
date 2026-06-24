import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';

export default function DashboardMpmScreen({ navigation }) {
  const { userData, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
    rejected: 0
  });

  useEffect(() => {
    const q = query(collection(db, 'aspirations'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let total = 0;
      let pending = 0; // 'Terkirim'
      let processing = 0; // 'Diverifikasi MPM', 'Diteruskan', 'Ditindaklanjuti'
      let completed = 0; // 'Selesai'
      let rejected = 0; // 'Ditolak'

      snapshot.forEach((doc) => {
        const data = doc.data();
        total++;
        const status = data.status?.toLowerCase();
        
        if (status === 'terkirim') {
          pending++;
        } else if (status === 'selesai') {
          completed++;
        } else if (status === 'ditolak') {
          rejected++;
        } else {
          processing++;
        }
      });

      setStats({ total, pending, processing, completed, rejected });
      setLoading(false);
    }, (error) => {
      console.error("Error reading MPM dashboard stats:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Apakah Anda yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout }
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.roleText}>Panel Mediator</Text>
          <Text style={styles.nameText}>{userData?.name || 'Moderator MPM'}</Text>
        </View>
        <TouchableOpacity 
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Info Banner */}
      <Card style={styles.infoCard}>
        <Ionicons name="shield-checkmark" size={32} color="#8B5CF6" style={{ marginRight: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>MPM Campus Mediator</Text>
          <Text style={styles.infoSubtitle}>
            Anda memiliki hak akses untuk memverifikasi, menentukan prioritas, meneruskan laporan, dan memperbarui status perkembangan.
          </Text>
        </View>
      </Card>

      {/* Main Moderation Stats */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Ringkasan Moderasi</Text>
        
        {loading ? (
          <ActivityIndicator size="large" color="#6C63FF" style={{ marginVertical: 30 }} />
        ) : (
          <View>
            <TouchableOpacity 
              onPress={() => navigation.navigate('ManageAspiration', { initialFilter: 'Terkirim' })}
              activeOpacity={0.9}
            >
              <Card style={[styles.largeStatCard, { borderLeftColor: '#F59E0B' }]}>
                <View style={styles.largeStatHeader}>
                  <Text style={styles.largeStatLabel}>Menunggu Verifikasi</Text>
                  <Badge label="Terkirim" />
                </View>
                <View style={styles.largeStatBody}>
                  <Text style={[styles.largeStatNumber, { color: '#FCD34D' }]}>{stats.pending}</Text>
                  <Ionicons name="time" size={36} color="rgba(245, 158, 11, 0.2)" />
                </View>
              </Card>
            </TouchableOpacity>

            <View style={styles.statsGrid}>
              <TouchableOpacity 
                style={styles.gridBtn}
                onPress={() => navigation.navigate('ManageAspiration')}
                activeOpacity={0.9}
              >
                <Card style={[styles.statCard, { borderLeftColor: '#8B5CF6' }]}>
                  <Text style={styles.statLabel}>Total Laporan</Text>
                  <Text style={styles.statNumber}>{stats.total}</Text>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.gridBtn}
                onPress={() => navigation.navigate('ManageAspiration', { initialFilter: 'Proses' })}
                activeOpacity={0.9}
              >
                <Card style={[styles.statCard, { borderLeftColor: '#3B82F6' }]}>
                  <Text style={styles.statLabel}>Sedang Diproses</Text>
                  <Text style={[styles.statNumber, { color: '#60A5FA' }]}>{stats.processing}</Text>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.gridBtn}
                onPress={() => navigation.navigate('ManageAspiration', { initialFilter: 'Selesai' })}
                activeOpacity={0.9}
              >
                <Card style={[styles.statCard, { borderLeftColor: '#10B981' }]}>
                  <Text style={styles.statLabel}>Selesai</Text>
                  <Text style={[styles.statNumber, { color: '#34D399' }]}>{stats.completed}</Text>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.gridBtn}
                onPress={() => navigation.navigate('ManageAspiration', { initialFilter: 'Ditolak' })}
                activeOpacity={0.9}
              >
                <Card style={[styles.statCard, { borderLeftColor: '#EF4444' }]}>
                  <Text style={styles.statLabel}>Ditolak</Text>
                  <Text style={[styles.statNumber, { color: '#F87171' }]}>{stats.rejected}</Text>
                </Card>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Quick Menu Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Menu Navigasi</Text>
        <Button 
          title="Buka Manajemen Aspirasi" 
          onPress={() => navigation.navigate('ManageAspiration')} 
          style={styles.actionBtn}
        />
        <Button 
          title="Buka Statistik Kampus" 
          onPress={() => navigation.navigate('StatistikTab')} 
          outline
          style={styles.actionBtnOutline}
        />
      </View>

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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  roleText: {
    color: '#8B5CF6',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  nameText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  logoutBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 24,
    backgroundColor: 'rgba(139, 92, 246, 0.04)',
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  infoSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 16,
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
  largeStatCard: {
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 16,
  },
  largeStatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  largeStatLabel: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  largeStatBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  largeStatNumber: {
    fontSize: 36,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridBtn: {
    width: '48%',
  },
  statCard: {
    borderLeftWidth: 4,
    padding: 14,
    marginVertical: 6,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 6,
  },
  actionsSection: {
    marginBottom: 40,
  },
  actionBtn: {
    marginVertical: 6,
    backgroundColor: '#8B5CF6',
  },
  actionBtnOutline: {
    marginVertical: 6,
    borderColor: '#8B5CF6',
  },
});
