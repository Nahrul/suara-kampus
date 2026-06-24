import React from 'react';
import { View, Text, StyleSheet, Image, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';

export default function ProfileScreen({ navigation }) {
  const { userData, logout, role } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Apakah Anda yakin ingin keluar dari aplikasi?',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Keluar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (err) {
              Alert.alert('Eror', 'Gagal logout');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil Saya</Text>
      </View>

      {/* Profile Card */}
      <Card style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarBorder}>
            <Ionicons 
              name={role === 'mpm' ? 'shield-checkmark-outline' : 'person-outline'} 
              size={50} 
              color="#8B5CF6" 
            />
          </View>
          {role === 'mpm' && (
            <View style={styles.badgeMpm}>
              <Text style={styles.badgeMpmText}>Mediator MPM</Text>
            </View>
          )}
        </View>

        <Text style={styles.name}>{userData?.name || 'Mahasiswa'}</Text>
        <Text style={styles.email}>{userData?.email || 'email@student.kampus.ac.id'}</Text>
        
        <View style={styles.divider} />
        
        <View style={styles.infoRow}>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Role</Text>
            <Text style={styles.infoValue}>{role === 'mpm' ? 'MPM (Mediator)' : 'Mahasiswa'}</Text>
          </View>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>Nomor Identitas</Text>
            <Text style={styles.infoValue}>{role === 'mpm' ? 'KTA-MPM' : (userData?.nim || '-')}</Text>
          </View>
        </View>
      </Card>

      {/* Settings Options */}
      <Card style={styles.optionsCard}>
        {role === 'mpm' ? (
          <TouchableOpacity 
            style={styles.optionRow} 
            onPress={() => navigation.navigate('DashboardMPM')}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="apps-outline" size={20} color="#8B5CF6" style={styles.optionIcon} />
              <Text style={styles.optionText}>Kembali ke Dashboard MPM</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.3)" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.optionRow} 
            onPress={() => navigation.navigate('RiwayatAspirasi')}
          >
            <View style={styles.optionLeft}>
              <Ionicons name="time-outline" size={20} color="#6C63FF" style={styles.optionIcon} />
              <Text style={styles.optionText}>Riwayat Laporan Saya</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.3)" />
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.optionRow} 
          onPress={() => navigation.navigate('TrackingTicket')}
        >
          <View style={styles.optionLeft}>
            <Ionicons name="search-outline" size={20} color="#3B82F6" style={styles.optionIcon} />
            <Text style={styles.optionText}>Lacak Tiket Aspirasi</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.3)" />
        </TouchableOpacity>
      </Card>

      {/* Logout Button */}
      <Button 
        title="Keluar / Log Out" 
        onPress={handleLogout} 
        outline
        style={styles.logoutBtn}
      />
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
    marginTop: 40,
    marginBottom: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 16,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarBorder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(139, 92, 246, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeMpm: {
    backgroundColor: '#8B5CF6',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
    bottom: 0,
  },
  badgeMpmText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  email: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    width: '100%',
    marginVertical: 20,
  },
  infoRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
  },
  infoCol: {
    alignItems: 'center',
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  infoValue: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  optionsCard: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    marginRight: 12,
  },
  optionText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '500',
  },
  logoutBtn: {
    borderColor: '#EF4444',
  },
});
