import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register } = useAuth();

  const handleRegister = async () => {
    if (!name || !nim || !email || !password || !confirmPassword) {
      Alert.alert('Eror', 'Semua field wajib diisi');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Eror', 'Konfirmasi password tidak cocok');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Eror', 'Password minimal 6 karakter');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, name, nim);
      Alert.alert('Registrasi Berhasil', 'Akun Anda berhasil didaftarkan!', [
        { text: 'OK' }
      ]);
    } catch (error) {
      console.error(error);
      let errMsg = 'Terjadi kesalahan saat registrasi';
      if (error.code === 'auth/email-already-in-use') {
        errMsg = 'Email sudah digunakan oleh akun lain';
      } else if (error.code === 'auth/invalid-email') {
        errMsg = 'Format email tidak valid';
      } else if (error.code === 'auth/weak-password') {
        errMsg = 'Password terlalu lemah';
      }
      Alert.alert('Registrasi Gagal', errMsg);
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
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Daftar Akun</Text>
          <Text style={styles.subtitle}>Lengkapi formulir mahasiswa ITKES Mahardika</Text>
        </View>

        <Card style={styles.card}>
          <Input
            label="Nama Lengkap"
            value={name}
            onChangeText={setName}
            placeholder="Masukkan nama lengkap"
            autoCapitalize="words"
          />

          <Input
            label="NIM (Nomor Induk Mahasiswa)"
            value={nim}
            onChangeText={setNim}
            placeholder="Contoh: 2209106001"
            keyboardType="number-pad"
          />

          <Input
            label="Email Mahasiswa"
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
              placeholder="Minimal 6 karakter"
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

          <Input
            label="Konfirmasi Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Ulangi password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />

          <Button 
            title="Daftar" 
            onPress={handleRegister} 
            loading={loading}
            style={styles.submitBtn}
          />

          <View style={styles.loginLinkContainer}>
            <Text style={styles.loginLinkText}>Sudah punya akun? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLinkTextBold}>Masuk</Text>
            </TouchableOpacity>
          </View>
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
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    marginBottom: 24,
    position: 'relative',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 6,
  },
  card: {
    padding: 20,
    marginBottom: 30,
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
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  loginLinkText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  loginLinkTextBold: {
    color: '#8B5CF6',
    fontWeight: '700',
    fontSize: 14,
  },
});
