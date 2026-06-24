import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import Card from '../components/Card';
import Badge from '../components/Badge';
import { formatDate } from '../utils/helpers';
import { getSentimentEmoji } from '../utils/sentiment';

export default function TrendingIssueScreen({ navigation }) {
  const [trendingList, setTrendingList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ambil Top 5 aspirasi dengan voteCount tertinggi
    const q = query(
      collection(db, 'aspirations'),
      orderBy('voteCount', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setTrendingList(list);
      setLoading(false);
    }, (error) => {
      console.error("Error reading trending issues:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const getRankIndicator = (index) => {
    if (index === 0) return { icon: 'trophy', color: '#FBBF24', label: '1st' }; // Emas
    if (index === 1) return { icon: 'trophy', color: '#94A3B8', label: '2nd' }; // Perak
    if (index === 2) return { icon: 'trophy', color: '#B45309', label: '3rd' }; // Perunggu
    return { icon: 'trending-up', color: 'rgba(255,255,255,0.3)', label: `${index + 1}` };
  };

  const renderTrendingItem = ({ item, index }) => {
    const rank = getRankIndicator(index);
    
    return (
      <TouchableOpacity 
        onPress={() => navigation.navigate('DetailAspirasi', { id: item.id })}
        activeOpacity={0.9}
      >
        <Card style={styles.card}>
          {/* Rank Badge */}
          <View style={styles.rankContainer}>
            <View style={[styles.rankCircle, { borderColor: rank.color }]}>
              <Ionicons name={rank.icon} size={16} color={rank.color} />
              <Text style={[styles.rankText, { color: rank.color }]}>{rank.label}</Text>
            </View>
            <View style={styles.supportSummary}>
              <Ionicons name="thumbs-up" size={14} color="#6C63FF" style={{ marginRight: 4 }} />
              <Text style={styles.supportCountText}>{item.voteCount || 0} Dukungan</Text>
            </View>
          </View>

          <View style={styles.contentContainer}>
            <View style={styles.cardHeader}>
              <Text style={styles.ticketId}>{item.ticketId}</Text>
              <Badge label={item.status} />
            </View>

            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>

            <View style={styles.footer}>
              <View style={styles.categoryBadge}>
                <Ionicons name="pricetag-outline" size={12} color="#94A3B8" style={{ marginRight: 4 }} />
                <Text style={styles.categoryText}>{item.category}</Text>
              </View>
              <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="flame" size={28} color="#EF4444" style={{ marginRight: 8 }} />
        <Text style={styles.headerTitle}>Trending Isu Kampus</Text>
      </View>
      <Text style={styles.subtitle}>
        Top 5 Laporan dengan jumlah dukungan/persetujuan mahasiswa terbanyak minggu ini.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
      ) : trendingList.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={48} color="rgba(255,255,255,0.15)" />
          <Text style={styles.emptyText}>Belum ada data isu yang didukung</Text>
        </Card>
      ) : (
        <FlatList
          data={trendingList}
          renderItem={renderTrendingItem}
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
  card: {
    flexDirection: 'row',
    padding: 12,
    marginVertical: 6,
  },
  rankContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.05)',
    paddingRight: 10,
    marginRight: 12,
  },
  rankCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  rankText: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 1,
  },
  supportSummary: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  supportCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  ticketId: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  desc: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.03)',
    paddingTop: 6,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    color: '#94A3B8',
    fontSize: 11,
  },
  dateText: {
    color: '#64748B',
    fontSize: 10,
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
