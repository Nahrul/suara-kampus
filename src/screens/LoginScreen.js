import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Eror', 'Semua field wajib diisi');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      // Alur navigasi ditangani secara dinamis di App.js berdasarkan AuthState
    } catch (error) {
      console.error(error);
      let errMsg = 'Terjadi kesalahan saat masuk';
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errMsg = 'Email atau password salah';
      } else if (error.code === 'auth/invalid-email') {
        errMsg = 'Format email tidak valid';
      }
      Alert.alert('Gagal Masuk', errMsg);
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
        <View style={styles.header}>
          <Image 
            source={require('../../assets/images/logo.png')} 
            style={styles.logoImage} 
            resizeMode="contain"
          />
          <Text style={styles.title}>Suara Kampus</Text>
          <Text style={styles.subtitle}>Institut Teknologi dan Kesehatan Mahardika</Text>
        </View>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Masuk Akun</Text>
          
          <Input
            label="Email Mahasiswa / Staff"
            value={email}
            onChangeText={setEmail}
            placeholder="nim@student.kampus.ac.id"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View style={styles.passwordContainer}>
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Masukkan password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.eyeIcon} 
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="rgba(255, 255, 255, 0.5)" 
              />
            </TouchableOpacity>
          </View>

          <Button 
            title="Masuk" 
            onPress={handleLogin} 
            loading={loading}
            style={styles.submitBtn}
          />

          <View style={styles.registerLinkContainer}>
            <Text style={styles.registerLinkText}>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLinkTextBold}>Daftar Sekarang</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Fitur Lacak Tiket tanpa Login */}
        <TouchableOpacity 
          style={styles.trackingBtn} 
          onPress={() => navigation.navigate('TrackingTicket')}
        >
          <Ionicons name="search-outline" size={18} color="#A78BFA" style={{ marginRight: 6 }} />
          <Text style={styles.trackingText}>Lacak Tiket Laporan (Tanpa Login)</Text>
        </TouchableOpacity>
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
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoImage: {
    width: 90,
    height: 90,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
  },
  card: {
    padding: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  passwordContainer: {
    position: 'relative',
    width: '100%',
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 40,
    height: 40,
    justifyContent: 'center',
  },
  submitBtn: {
    marginTop: 16,
  },
  registerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  registerLinkText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  registerLinkTextBold: {
    color: '#8B5CF6',
    fontWeight: '700',
    fontSize: 14,
  },
  trackingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
    paddingVertical: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  trackingText: {
    color: '#A78BFA',
    fontSize: 14,
    fontWeight: '600',
  },
});
