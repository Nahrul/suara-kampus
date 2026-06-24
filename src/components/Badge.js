import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Badge({ label }) {
  const getBadgeStyle = (val) => {
    const value = val?.toLowerCase();
    
    // Prioritas
    if (value === 'tinggi') return { bg: 'rgba(239, 68, 68, 0.15)', border: '#EF4444', text: '#FCA5A5' };
    if (value === 'sedang') return { bg: 'rgba(245, 158, 11, 0.15)', border: '#F59E0B', text: '#FCD34D' };
    if (value === 'rendah') return { bg: 'rgba(16, 185, 129, 0.15)', border: '#10B981', text: '#A7F3D0' };
    
    // Status
    if (value === 'terkirim') return { bg: 'rgba(59, 130, 246, 0.15)', border: '#3B82F6', text: '#93C5FD' };
    if (value === 'diverifikasi mpm') return { bg: 'rgba(139, 92, 246, 0.15)', border: '#8B5CF6', text: '#C4B5FD' };
    if (value === 'diteruskan') return { bg: 'rgba(99, 102, 241, 0.15)', border: '#6366F1', text: '#A5B4FC' };
    if (value === 'ditindaklanjuti') return { bg: 'rgba(236, 72, 153, 0.15)', border: '#EC4899', text: '#F9A8D4' };
    if (value === 'selesai') return { bg: 'rgba(16, 185, 129, 0.2)', border: '#10B981', text: '#34D399' };
    if (value === 'ditolak') return { bg: 'rgba(239, 68, 68, 0.2)', border: '#EF4444', text: '#F87171' };

    // Sentimen
    if (value === 'positif') return { bg: 'rgba(16, 185, 129, 0.15)', border: '#10B981', text: '#A7F3D0' };
    if (value === 'negatif') return { bg: 'rgba(239, 68, 68, 0.15)', border: '#EF4444', text: '#FCA5A5' };
    if (value === 'netral') return { bg: 'rgba(107, 114, 128, 0.15)', border: '#6B7280', text: '#D1D5DB' };

    // Default
    return { bg: 'rgba(255, 255, 255, 0.1)', border: 'rgba(255, 255, 255, 0.2)', text: '#E5E7EB' };
  };

  const style = getBadgeStyle(label);

  return (
    <View style={[styles.badge, { backgroundColor: style.bg, borderColor: style.border }]}>
      <Text style={[styles.text, { color: style.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
