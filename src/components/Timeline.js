import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDate } from '../utils/helpers';

const STAGES = [
  { key: 'Terkirim', label: 'Terkirim' },
  { key: 'Diverifikasi MPM', label: 'Diverifikasi MPM' },
  { key: 'Diteruskan', label: 'Diteruskan ke Pihak Terkait' },
  { key: 'Ditindaklanjuti', label: 'Ditindaklanjuti' },
  { key: 'Selesai', label: 'Selesai' },
];

export default function Timeline({ currentStatus, history = [] }) {
  // Tentukan apakah terminal state adalah 'Ditolak'
  const isRejected = currentStatus?.toLowerCase() === 'ditolak';
  
  // Custom list of stages based on whether it is rejected
  const stages = isRejected 
    ? [...STAGES.slice(0, 4), { key: 'Ditolak', label: 'Ditolak' }]
    : STAGES;

  // Map history to key-value for easy lookup of timestamps
  const historyMap = history.reduce((acc, curr) => {
    // Normalisasi key
    let key = curr.status;
    acc[key] = curr;
    return acc;
  }, {});

  // Dapatkan level indeks status saat ini
  const getCurrentStageIndex = () => {
    return stages.findIndex(s => s.key.toLowerCase() === currentStatus?.toLowerCase());
  };

  const currentStageIndex = getCurrentStageIndex();

  return (
    <View style={styles.container}>
      {stages.map((stage, index) => {
        const isCompleted = isRejected 
          ? (index <= currentStageIndex || !!historyMap[stage.key]) 
          : (index <= currentStageIndex || !!historyMap[stage.key]);
        const isCurrent = stage.key.toLowerCase() === currentStatus?.toLowerCase();
        const stageHistory = historyMap[stage.key] || history.find(h => h.status?.toLowerCase() === stage.key.toLowerCase());
        const timestampStr = stageHistory ? formatDate(stageHistory.createdAt) : null;
        const description = stageHistory?.description || '';

        return (
          <View key={stage.key} style={styles.row}>
            {/* Kolom Indikator & Garis */}
            <View style={styles.indicatorCol}>
              <View style={[
                styles.dot, 
                isCompleted && styles.dotCompleted,
                isCurrent && styles.dotCurrent
              ]}>
                {isCompleted ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : (
                  <View style={styles.dotInner} />
                )}
              </View>
              {index < stages.length - 1 && (
                <View style={[
                  styles.line, 
                  index < currentStageIndex && styles.lineCompleted
                ]} />
              )}
            </View>

            {/* Kolom Detail */}
            <View style={styles.contentCol}>
              <Text style={[
                styles.stageTitle,
                isCurrent && styles.stageTitleCurrent,
                isCompleted && styles.stageTitleCompleted
              ]}>
                {stage.label}
              </Text>
              
              {timestampStr && (
                <Text style={styles.timestamp}>
                  {timestampStr}
                </Text>
              )}

              {description ? (
                <Text style={styles.description}>
                  {description}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    minHeight: 65,
  },
  indicatorCol: {
    alignItems: 'center',
    marginRight: 16,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  dotCompleted: {
    borderColor: '#10B981',
    backgroundColor: '#10B981',
  },
  dotCurrent: {
    borderColor: '#8B5CF6',
    backgroundColor: '#1E293B',
    borderWidth: 3,
  },
  dotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 4,
    zIndex: 1,
  },
  lineCompleted: {
    backgroundColor: '#10B981',
  },
  contentCol: {
    flex: 1,
    paddingBottom: 20,
    justifyContent: 'flex-start',
  },
  stageTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  stageTitleCompleted: {
    color: '#E2E8F0',
  },
  stageTitleCurrent: {
    color: '#A78BFA',
    fontSize: 16,
    fontWeight: '700',
  },
  timestamp: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.4)',
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 4,
  },
});
