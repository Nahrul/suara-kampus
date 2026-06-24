import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert, 
  ActivityIndicator, 
  Modal 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  doc, 
  onSnapshot, 
  updateDoc, 
  collection, 
  query, 
  where, 
  orderBy, 
  setDoc, 
  deleteDoc, 
  getDoc,
  addDoc, 
  runTransaction 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Timeline from '../components/Timeline';
import Button from '../components/Button';
import Input from '../components/Input';
import { formatDate } from '../utils/helpers';
import { getSentimentEmoji } from '../utils/sentiment';

const STATUS_OPTIONS = ['Terkirim', 'Diverifikasi MPM', 'Diteruskan', 'Ditindaklanjuti', 'Selesai', 'Ditolak'];
const PRIORITY_OPTIONS = ['Tinggi', 'Sedang', 'Rendah'];

export default function DetailAspirationScreen({ route, navigation }) {
  const { id } = route.params;
  const { userData, role } = useAuth();
  
  const [aspiration, setAspiration] = useState(null);
  const [progressHistory, setProgressHistory] = useState([]);
  const [responses, setResponses] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [voted, setVoted] = useState(false);
  const [voteLoading, setVoteLoading] = useState(false);
  
  // Comments
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  // Modal Moderasi (khusus MPM)
  const [modalVisible, setModalVisible] = useState(false);
  const [modStatus, setModStatus] = useState('');
  const [modPriority, setModPriority] = useState('');
  const [modDesc, setModDesc] = useState('');
  const [modForwardTo, setModForwardTo] = useState('');
  const [modLoading, setModLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    // 1. Snapshot Listener Aspiration
    const unsubAspiration = onSnapshot(doc(db, 'aspirations', id), async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setAspiration({ id: docSnap.id, ...data });
        setModStatus(data.status);
        setModPriority(data.priority);

        // Cek apakah user saat ini sudah mem-vote laporan ini
        if (userData?.uid) {
          const voteId = `${userData.uid}_${docSnap.id}`;
          const voteSnap = await getDoc(doc(db, 'votes', voteId));
          setVoted(voteSnap.exists());
        }
      } else {
        Alert.alert('Eror', 'Laporan tidak ditemukan');
        navigation.goBack();
      }
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });

    // 2. Snapshot Listener Progress History
    const qHistory = query(
      collection(db, 'progress_history'),
      where('aspirationId', '==', id),
      orderBy('createdAt', 'asc')
    );
    const unsubHistory = onSnapshot(qHistory, (snap) => {
      const histList = [];
      snap.forEach(d => histList.push({ id: d.id, ...d.data() }));
      setProgressHistory(histList);
    });

    // 3. Snapshot Listener Responses (Comments)
    const qResponses = query(
      collection(db, 'responses'),
      where('aspirationId', '==', id),
      orderBy('createdAt', 'asc')
    );
    const unsubResponses = onSnapshot(qResponses, (snap) => {
      const respList = [];
      snap.forEach(d => respList.push({ id: d.id, ...d.data() }));
      setResponses(respList);
    });

    return () => {
      unsubAspiration();
      unsubHistory();
      unsubResponses();
    };
  }, [id, userData]);

  // Handle Voting
  const handleVote = async () => {
    if (!userData) {
      Alert.alert('Akses Ditolak', 'Silakan masuk akun terlebih dahulu untuk memberikan dukungan.');
      return;
    }

    setVoteLoading(true);
    const voteId = `${userData.uid}_${aspiration.id}`;
    const voteDocRef = doc(db, 'votes', voteId);
    const aspirationDocRef = doc(db, 'aspirations', aspiration.id);

    try {
      if (voted) {
        // Unvote (menggunakan transaction untuk keamanan)
        await runTransaction(db, async (transaction) => {
          const aspSnap = await transaction.get(aspirationDocRef);
          if (!aspSnap.exists()) throw "Dokumen tidak ditemukan";
          
          const currentVotes = aspSnap.data().voteCount || 0;
          
          transaction.delete(voteDocRef);
          transaction.update(aspirationDocRef, { 
            voteCount: Math.max(0, currentVotes - 1) 
          });
        });
        setVoted(false);
      } else {
        // Vote
        await runTransaction(db, async (transaction) => {
          const aspSnap = await transaction.get(aspirationDocRef);
          if (!aspSnap.exists()) throw "Dokumen tidak ditemukan";
          
          const currentVotes = aspSnap.data().voteCount || 0;
          
          transaction.set(voteDocRef, {
            studentId: userData.uid,
            aspirationId: aspiration.id,
            createdAt: new Date().toISOString()
          });
          transaction.update(aspirationDocRef, { 
            voteCount: currentVotes + 1 
          });
        });
        setVoted(true);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Eror', 'Gagal memproses dukungan Anda');
    } finally {
      setVoteLoading(false);
    }
  };

  // Handle Send Comment
  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    
    setCommentLoading(true);
    try {
      const commentData = {
        aspirationId: aspiration.id,
        authorId: userData.uid,
        authorName: role === 'mpm' ? 'MPM (Mediator)' : (aspiration.isAnonymous && aspiration.studentId === userData.uid ? 'Pembuat Laporan (Anonim)' : userData.name),
        content: commentText.trim(),
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'responses'), commentData);
      
      // Tambahkan notifikasi jika yang berkomentar adalah MPM dan pembuatnya mahasiswa
      if (role === 'mpm' && aspiration.studentId !== userData.uid) {
        await addDoc(collection(db, 'notifications'), {
          studentId: aspiration.studentId,
          aspirationId: aspiration.id,
          ticketId: aspiration.ticketId,
          title: 'Tanggapan Baru',
          body: `MPM memberikan tanggapan baru pada laporan ${aspiration.ticketId}.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }

      setCommentText('');
    } catch (err) {
      console.error(err);
      Alert.alert('Eror', 'Gagal mengirim tanggapan');
    } finally {
      setCommentLoading(false);
    }
  };

  // Handle Moderasi (MPM)
  const handleModeration = async () => {
    if (!modStatus || !modPriority) {
      Alert.alert('Eror', 'Silakan pilih status dan prioritas');
      return;
    }

    setModLoading(true);

    try {
      const aspirationDocRef = doc(db, 'aspirations', aspiration.id);
      
      // Tentukan keterangan default jika dikosongkan
      let statusDescription = modDesc.trim();
      if (!statusDescription) {
        if (modStatus === 'Diverifikasi MPM') statusDescription = 'Laporan telah diverifikasi oleh MPM dan siap ditindaklanjuti.';
        else if (modStatus === 'Diteruskan') statusDescription = `Laporan telah diteruskan ke instansi terkait${modForwardTo ? ` (${modForwardTo})` : ''}.`;
        else if (modStatus === 'Ditindaklanjuti') statusDescription = 'Laporan sedang ditindaklanjuti oleh pihak kampus.';
        else if (modStatus === 'Selesai') statusDescription = 'Aspirasi / keluhan Anda telah selesai diproses. Terima kasih!';
        else if (modStatus === 'Ditolak') statusDescription = 'Laporan Anda ditolak setelah melalui proses pemeriksaan.';
        else statusDescription = `Progress laporan diperbarui menjadi ${modStatus}`;
      }

      // 1. Update Dokumen Aspirasi
      await updateDoc(aspirationDocRef, {
        status: modStatus,
        priority: modPriority,
        updatedAt: new Date().toISOString()
      });

      // 2. Tambah data ke collection progress_history
      await addDoc(collection(db, 'progress_history'), {
        aspirationId: aspiration.id,
        status: modStatus,
        description: statusDescription,
        updatedBy: userData.uid,
        createdAt: new Date().toISOString()
      });

      // 3. Tambah Notifikasi untuk mahasiswa
      await addDoc(collection(db, 'notifications'), {
        studentId: aspiration.studentId,
        aspirationId: aspiration.id,
        ticketId: aspiration.ticketId,
        title: `Status Laporan Diperbarui`,
        body: `Laporan Anda (${aspiration.ticketId}) telah diperbarui menjadi: ${modStatus}.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });

      setModalVisible(false);
      setModDesc('');
      setModForwardTo('');
      Alert.alert('Sukses', 'Moderasi berhasil disimpan');
    } catch (err) {
      console.error(err);
      Alert.alert('Eror', 'Gagal memproses moderasi');
    } finally {
      setModLoading(false);
    }
  };

  if (loading || !aspiration) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  // Cek identitas pengirim (tampilkan anonimitas sesuai aturan)
  const isOwner = userData?.uid === aspiration.studentId;
  const showIdentity = !aspiration.isAnonymous || role === 'mpm' || isOwner;
  const senderText = showIdentity 
    ? `${aspiration.studentName} (${aspiration.studentNim})` 
    : 'Mahasiswa (Anonim)';

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Laporan</Text>
        {role === 'mpm' && (
          <TouchableOpacity 
            style={styles.modIconBtn}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="options-outline" size={24} color="#8B5CF6" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Ticket Header Card */}
        <Card style={styles.ticketCard}>
          <View style={styles.ticketMeta}>
            <Text style={styles.ticketId}>{aspiration.ticketId}</Text>
            <View style={styles.headerBadges}>
              <Text style={{ fontSize: 16, marginRight: 8 }}>{getSentimentEmoji(aspiration.sentiment)}</Text>
              <Badge label={aspiration.priority} />
              <View style={{ width: 6 }} />
              <Badge label={aspiration.status} />
            </View>
          </View>
          
          <Text style={styles.title}>{aspiration.title}</Text>
          
          <View style={styles.infoLine}>
            <Ionicons name="person-outline" size={14} color="#94A3B8" style={{ marginRight: 6 }} />
            <Text style={styles.infoLabel}>Pengirim: </Text>
            <Text style={[styles.infoValue, aspiration.isAnonymous && { color: '#FCD34D' }]}>
              {senderText} {aspiration.isAnonymous && role === 'mpm' && '(Anonim ke Publik)'}
            </Text>
          </View>

          <View style={styles.infoLine}>
            <Ionicons name="pricetag-outline" size={14} color="#94A3B8" style={{ marginRight: 6 }} />
            <Text style={styles.infoLabel}>Kategori: </Text>
            <Text style={styles.infoValue}>{aspiration.category}</Text>
          </View>

          <View style={styles.infoLine}>
            <Ionicons name="time-outline" size={14} color="#94A3B8" style={{ marginRight: 6 }} />
            <Text style={styles.infoLabel}>Dikirim: </Text>
            <Text style={styles.infoValue}>{formatDate(aspiration.createdAt)}</Text>
          </View>

          <View style={styles.divider} />
          
          <Text style={styles.descTitle}>Deskripsi Masalah / Saran:</Text>
          <Text style={styles.description}>{aspiration.description}</Text>

          {/* Voting Action Section */}
          <View style={styles.voteSection}>
            <TouchableOpacity 
              style={[
                styles.voteBtn,
                voted && styles.voteBtnActive
              ]}
              onPress={handleVote}
              disabled={voteLoading}
            >
              {voteLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons 
                    name={voted ? "thumbs-up" : "thumbs-up-outline"} 
                    size={18} 
                    color="#FFFFFF" 
                    style={{ marginRight: 8 }} 
                  />
                  <Text style={styles.voteBtnText}>
                    {voted ? 'Batal Mendukung' : 'Saya Setuju'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
            
            <View style={styles.voteCountContainer}>
              <Text style={styles.voteCountNum}>{aspiration.voteCount || 0}</Text>
              <Text style={styles.voteCountText}> Mahasiswa Mendukung</Text>
            </View>
          </View>
        </Card>

        {/* Timeline Stepper Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Timeline Progress</Text>
          <Timeline currentStatus={aspiration.status} history={progressHistory} />
        </Card>

        {/* Responses & Feedback Thread Section */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tanggapan & Diskusi</Text>
          
          {responses.length === 0 ? (
            <Text style={styles.noResponsesText}>Belum ada tanggapan untuk laporan ini</Text>
          ) : (
            responses.map((resp) => {
              const isMpmAuthor = resp.authorName?.includes('MPM');
              return (
                <View 
                  key={resp.id} 
                  style={[
                    styles.commentBubble,
                    isMpmAuthor && styles.commentBubbleMpm
                  ]}
                >
                  <View style={styles.commentHeader}>
                    <Text style={[styles.commentAuthor, isMpmAuthor && styles.commentAuthorMpm]}>
                      {resp.authorName}
                    </Text>
                    <Text style={styles.commentDate}>{formatDate(resp.createdAt)}</Text>
                  </View>
                  <Text style={styles.commentContent}>{resp.content}</Text>
                </View>
              );
            })
          )}

          {/* Comment Form */}
          {userData ? (
            <View style={styles.commentForm}>
              <TextInput
                style={styles.commentInput}
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Tulis tanggapan atau komentar..."
                placeholderTextColor="rgba(255, 255, 255, 0.4)"
                multiline
              />
              <TouchableOpacity 
                style={styles.sendCommentBtn}
                onPress={handleSendComment}
                disabled={commentLoading || !commentText.trim()}
              >
                {commentLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.loginToCommentText}>Silakan login untuk memberikan tanggapan</Text>
          )}
        </Card>
        
        {/* Padding Bottom */}
        <View style={{ height: 60 }} />
      </ScrollView>

      {/* MODAL MODERASI MPM */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Moderasi Laporan</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
              {/* Prioritas Selector */}
              <Text style={styles.modLabel}>Ubah Prioritas</Text>
              <View style={styles.modOptionsRow}>
                {PRIORITY_OPTIONS.map((p) => {
                  const isSelected = modPriority === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      style={[styles.modOptionBtn, isSelected && styles.modOptionBtnSelected]}
                      onPress={() => setModPriority(p)}
                    >
                      <Text style={[styles.modOptionText, isSelected && styles.modOptionTextSelected]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Status Selector */}
              <Text style={styles.modLabel}>Ubah Status Progress</Text>
              <View style={styles.modStatusGrid}>
                {STATUS_OPTIONS.map((s) => {
                  const isSelected = modStatus === s;
                  return (
                    <TouchableOpacity
                      key={s}
                      style={[
                        styles.modStatusBtn, 
                        isSelected && styles.modStatusBtnSelected
                      ]}
                      onPress={() => setModStatus(s)}
                    >
                      <Text style={[
                        styles.modStatusText,
                        isSelected && styles.modStatusTextSelected
                      ]}>
                        {s}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Forward to instansi (hanya jika Diteruskan) */}
              {modStatus === 'Diteruskan' && (
                <Input
                  label="Diteruskan ke Pihak / Instansi mana?"
                  value={modForwardTo}
                  onChangeText={setModForwardTo}
                  placeholder="Contoh: BEM, Himpunan Elektro, Wakil Dekan 1"
                />
              )}

              {/* Deskripsi Progress */}
              <Input
                label="Catatan Perkembangan / Keterangan Tambahan"
                value={modDesc}
                onChangeText={setModDesc}
                placeholder="Tuliskan alasan/keterangan update ini untuk dibaca mahasiswa (opsional)"
                multiline
                numberOfLines={3}
              />

              <Button 
                title="Simpan Perubahan" 
                onPress={handleModeration} 
                loading={modLoading}
                style={styles.modalSubmitBtn}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginLeft: -10, // balancing offset
  },
  modIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  ticketCard: {
    padding: 20,
  },
  ticketMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  ticketId: {
    color: '#A78BFA',
    fontSize: 14,
    fontWeight: '800',
  },
  headerBadges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
    lineHeight: 26,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 13,
  },
  infoValue: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginVertical: 16,
  },
  descTitle: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  description: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 20,
  },
  voteSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.02)',
  },
  voteBtn: {
    backgroundColor: '#6C63FF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  voteBtnActive: {
    backgroundColor: '#10B981',
  },
  voteBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  voteCountContainer: {
    alignItems: 'flex-end',
    flex: 1,
    marginLeft: 10,
  },
  voteCountNum: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  voteCountText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionCard: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  noResponsesText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    marginVertical: 12,
  },
  commentBubble: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
  },
  commentBubbleMpm: {
    borderColor: 'rgba(139, 92, 246, 0.25)',
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  commentAuthor: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
  },
  commentAuthorMpm: {
    color: '#A78BFA',
  },
  commentDate: {
    color: '#64748B',
    fontSize: 11,
  },
  commentContent: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },
  commentForm: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 14,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginRight: 10,
    maxHeight: 80,
  },
  sendCommentBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginToCommentText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 13,
    textAlign: 'center',
    marginVertical: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E2E8F0',
    marginTop: 12,
    marginBottom: 8,
  },
  modOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modOptionBtn: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  modOptionBtnSelected: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  modOptionText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  modOptionTextSelected: {
    color: '#FFFFFF',
  },
  modStatusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  modStatusBtn: {
    width: '47%',
    paddingVertical: 10,
    marginHorizontal: '1.5%',
    marginVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  modStatusBtnSelected: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  modStatusText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  modStatusTextSelected: {
    color: '#FFFFFF',
  },
  modalSubmitBtn: {
    marginTop: 20,
    backgroundColor: '#10B981',
  },
});
