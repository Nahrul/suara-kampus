import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

export default function CustomChart({ data = [], type = 'bar' }) {
  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Tidak ada data statistik untuk ditampilkan</Text>
      </View>
    );
  }

  // Tipe 1: Bar Chart (Horizontal Category Distribution)
  if (type === 'bar') {
    // Cari jumlah maksimal untuk skala persentase
    const maxVal = Math.max(...data.map(d => d.value), 1);

    return (
      <View style={styles.chartContainer}>
        {data.map((item, idx) => {
          const percentage = (item.value / maxVal) * 100;
          return (
            <View key={item.label || idx} style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.value}>{item.value} Laporan</Text>
              </View>
              <View style={styles.track}>
                <View style={[
                  styles.bar, 
                  { 
                    width: `${percentage}%`,
                    backgroundColor: item.color || '#8B5CF6' 
                  }
                ]} />
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  // Tipe 2: Grid Summary / Status Blocks
  if (type === 'status') {
    return (
      <View style={styles.gridContainer}>
        {data.map((item, idx) => {
          return (
            <View 
              key={item.label || idx} 
              style={[
                styles.statusBlock,
                { borderLeftColor: item.color || '#6C63FF' }
              ]}
            >
              <Text style={styles.blockLabel}>{item.label}</Text>
              <Text style={[styles.blockValue, { color: item.color || '#FFFFFF' }]}>
                {item.value}
              </Text>
              <Text style={styles.blockSubtitle}>{item.subtitle || 'Laporan'}</Text>
            </View>
          );
        })}
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  emptyContainer: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 14,
  },
  chartContainer: {
    paddingVertical: 4,
  },
  row: {
    marginVertical: 8,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  track: {
    height: 10,
    backgroundColor: '#334155',
    borderRadius: 99,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 99,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  statusBlock: {
    width: '48%',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  blockLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  blockValue: {
    fontSize: 28,
    fontWeight: '800',
    marginVertical: 4,
  },
  blockSubtitle: {
    color: 'rgba(255, 255, 255, 0.35)',
    fontSize: 11,
  },
});
