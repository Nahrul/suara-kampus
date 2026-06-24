import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, writeBatch, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import { formatDate } from '../utils/helpers';

export default function NotificationScreen({ navigation }) {
  const { userData } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.uid) return;

    // Ambil notifikasi milik mahasiswa ini, urutkan terbaru
    const q = query(
      collection(db, 'notifications'),
      where('studentId', '==', userData.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setNotifications(list);
      setLoading(false);
    }, (error) => {
      console.error("Error reading notifications:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [userData]);

  const handleMarkAsRead = async (notif) => {
    try {
      const notifRef = doc(db, 'notifications', notif.id);
      await updateDoc(notifRef, { isRead: true });
      
      // Navigasi ke detail aspirasi
      navigation.navigate('DetailAspirasi', { id: notif.aspirationId });
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    if (unread.length === 0) return;

    try {
      // Tandai semua secara bulk
      const batch = writeBatch(db);
      unread.forEach((n) => {
        const ref = doc(db, 'notifications', n.id);
        batch.update(ref, { isRead: true });
      });
      await batch.commit();
      Alert.alert('Sukses', 'Semua notifikasi ditandai sebagai terbaca.');
    } catch (err) {
      console.error(err);
      Alert.alert('Eror', 'Gagal memperbarui notifikasi.');
    }
  };

  const renderNotifItem = ({ item }) => {
    return (
      <TouchableOpacity 
        onPress={() => handleMarkAsRead(item)}
        activeOpacity={0.9}
      >
        <Card style={[styles.card, !item.isRead && styles.cardUnread]}>
          <View style={styles.cardHeader}>
            <View style={styles.titleRow}>
              {!item.isRead && <View style={styles.unreadDot} />}
              <Text style={[styles.title, !item.isRead && styles.titleUnread]}>
                {item.title}
              </Text>
            </View>
            <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
          </View>
          
          <Text style={styles.body}>{item.body}</Text>
          
          <View style={styles.footer}>
            <Text style={styles.ticketId}>Tiket: {item.ticketId}</Text>
            <Text style={styles.seeDetailText}>Lihat Detail &gt;</Text>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="notifications" size={26} color="#8B5CF6" style={{ marginRight: 8 }} />
          <Text style={styles.headerTitle}>Notifikasi</Text>
        </View>
        {notifications.some(n => !n.isRead) && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAllText}>Tandai Semua Dibaca</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
      ) : notifications.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="notifications-off-outline" size={48} color="rgba(255, 255, 255, 0.15)" />
          <Text style={styles.emptyText}>Tidak ada notifikasi masuk</Text>
        </Card>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotifItem}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  markAllText: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    marginVertical: 6,
    padding: 14,
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
  },
  cardUnread: {
    backgroundColor: 'rgba(108, 99, 255, 0.05)',
    borderColor: 'rgba(108, 99, 255, 0.2)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6C63FF',
    marginRight: 8,
  },
  title: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '600',
  },
  titleUnread: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dateText: {
    color: '#64748B',
    fontSize: 10,
  },
  body: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 8,
  },
  ticketId: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '600',
  },
  seeDetailText: {
    color: '#6C63FF',
    fontSize: 11,
    fontWeight: '600',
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
