import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import { generateTicketId } from '../utils/helpers';
import { analyzeSentiment } from '../utils/sentiment';

const CATEGORIES = ['Akademik', 'Dosen', 'Fasilitas', 'Keuangan', 'Organisasi', 'Kebijakan Kampus', 'Saran', 'Lainnya'];

export default function CreateAspirationScreen({ navigation }) {
  const { userData } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Akademik');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Eror', 'Judul dan deskripsi laporan wajib diisi');
      return;
    }

    setLoading(true);

    try {
      // 1. Generate Ticket ID & Sentiment
      const ticketId = generateTicketId();
      const sentiment = analyzeSentiment(description);

      // 2. Siapkan data laporan
      const aspirationData = {
        ticketId,
        studentId: userData.uid,
        // Data identitas disimpan asli di database tapi disembunyikan di UI jika anonymous
        studentName: userData.name,
        studentNim: userData.nim,
        title: title.trim(),
        description: description.trim(),
        category,
        priority: 'Sedang', // Default priority awal
        status: 'Terkirim', // Default status awal
        sentiment,
        isAnonymous,
        voteCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // 3. Simpan ke Firestore aspirations collection
      const docRef = await addDoc(collection(db, 'aspirations'), aspirationData);
      const aspirationId = docRef.id;

      // 4. Catat history awal ke progress_history collection
      await addDoc(collection(db, 'progress_history'), {
        aspirationId,
        status: 'Terkirim',
        description: 'Laporan berhasil dibuat dan sedang menunggu verifikasi oleh MPM.',
        updatedBy: userData.uid,
        createdAt: new Date().toISOString()
      });

      Alert.alert(
        'Laporan Dikirim',
        `Aspirasi Anda berhasil terkirim!\n\nNomor Tiket: ${ticketId}\nSentimen: ${sentiment === 'Positif' ? '😊 Positif' : sentiment === 'Negatif' ? '😡 Negatif' : '😐 Netral'}`,
        [
          { 
            text: 'OK', 
            onPress: () => {
              navigation.goBack();
              // Opsional: langsung navigate ke detail
            } 
          }
        ]
      );
    } catch (error) {
      console.error("Error creating aspiration:", error);
      Alert.alert('Eror', 'Gagal mengirim laporan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Buat Aspirasi</Text>
        </View>

        {/* Form Card */}
        <Card style={styles.formCard}>
          <Input
            label="Judul Laporan / Aspirasi"
            value={title}
            onChangeText={setTitle}
            placeholder="Tuliskan ringkasan masalah / saran"
            autoCapitalize="sentences"
          />

          <Input
            label="Deskripsi Lengkap"
            value={description}
            onChangeText={setDescription}
            placeholder="Jelaskan secara mendetail (Sistem akan menganalisis sentimen dari tulisan ini)"
            multiline
            numberOfLines={5}
            autoCapitalize="sentences"
          />

          {/* Kategori Selector */}
          <Text style={styles.label}>Pilih Kategori</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryBtn, isSelected && styles.categoryBtnSelected]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.categoryBtnText, isSelected && styles.categoryBtnTextSelected]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Anonymous Switch */}
          <View style={styles.switchRow}>
            <View style={styles.switchLabelCol}>
              <Text style={styles.switchLabel}>Kirim Secara Anonim</Text>
              <Text style={styles.switchDesc}>Nama & NIM Anda disembunyikan dari publik (hanya MPM yang tahu)</Text>
            </View>
            <Switch
              value={isAnonymous}
              onValueChange={setIsAnonymous}
              trackColor={{ false: '#334155', true: '#8B5CF6' }}
              thumbColor={isAnonymous ? '#FFFFFF' : '#94A3B8'}
            />
          </View>

          <Button 
            title="Kirim Aspirasi" 
            onPress={handleSubmit} 
            loading={loading}
            style={styles.submitBtn}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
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
  formCard: {
    padding: 20,
    marginBottom: 30,
  },
  label: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 14,
    marginBottom: 8,
    paddingLeft: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  categoryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  categoryBtnSelected: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  categoryBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryBtnTextSelected: {
    color: '#FFFFFF',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    marginTop: 10,
    marginBottom: 20,
  },
  switchLabelCol: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  switchDesc: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  submitBtn: {
    marginTop: 10,
  },
});
