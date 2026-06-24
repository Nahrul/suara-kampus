import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Context
import { AuthProvider, useAuth } from './src/context/AuthContext';

// Import Screens
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import CreateAspirationScreen from './src/screens/CreateAspirationScreen';
import DetailAspirationScreen from './src/screens/DetailAspirationScreen';
import TrackingTicketScreen from './src/screens/TrackingTicketScreen';
import TrendingIssueScreen from './src/screens/TrendingIssueScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import DashboardMpmScreen from './src/screens/DashboardMpmScreen';
import ManageAspirationScreen from './src/screens/ManageAspirationScreen';
import AspirationHistoryScreen from './src/screens/AspirationHistoryScreen';
import NotificationScreen from './src/screens/NotificationScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Custom Dark Navigation Theme
const MyTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0F172A',
    card: '#1E293B',
    text: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.05)',
  },
};

// 1. AUTH FLOW NAVIGATOR (Untuk pengguna belum login)
function AuthNavigator() {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        contentStyle: { backgroundColor: '#0F172A' }
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="TrackingTicket" component={TrackingTicketScreen} />
    </Stack.Navigator>
  );
}

// 2. STUDENT BOTTOM TAB NAVIGATOR (Untuk mahasiswa)
function StudentTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1E293B',
          borderTopColor: 'rgba(255, 255, 255, 0.05)',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarActiveTintColor: '#8B5CF6',
        tabBarInactiveTintColor: '#64748B',
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'HomeTab') iconName = 'home';
          else if (route.name === 'TrendingTab') iconName = 'flame';
          else if (route.name === 'StatistikTab') iconName = 'bar-chart';
          else if (route.name === 'NotifikasiTab') iconName = 'notifications';
          else if (route.name === 'ProfilTab') iconName = 'person';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="TrendingTab" component={TrendingIssueScreen} options={{ title: 'Trending' }} />
      <Tab.Screen name="StatistikTab" component={StatisticsScreen} options={{ title: 'Statistik' }} />
      <Tab.Screen name="NotifikasiTab" component={NotificationScreen} options={{ title: 'Notifikasi' }} />
      <Tab.Screen name="ProfilTab" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}

// 3. STUDENT FLOW NAVIGATOR
function StudentNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentMain" component={StudentTabNavigator} />
      <Stack.Screen name="CreateAspiration" component={CreateAspirationScreen} />
      <Stack.Screen name="DetailAspirasi" component={DetailAspirationScreen} />
      <Stack.Screen name="RiwayatAspirasi" component={AspirationHistoryScreen} />
      <Stack.Screen name="TrackingTicket" component={TrackingTicketScreen} />
    </Stack.Navigator>
  );
}

// 4. MPM FLOW NAVIGATOR (Untuk moderator)
function MpmNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DashboardMPM" component={DashboardMpmScreen} />
      <Stack.Screen name="ManageAspiration" component={ManageAspirationScreen} />
      <Stack.Screen name="DetailAspirasi" component={DetailAspirationScreen} />
      {/* MPM bisa membuka tab statistik juga */}
      <Stack.Screen name="StatistikTab" component={StatisticsScreen} />
    </Stack.Navigator>
  );
}

// Navigasi Inti berdasarkan status Auth & Role
function NavigationWrapper() {
  const { user, loading, role } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={MyTheme}>
      {user ? (
        role === 'mpm' ? <MpmNavigator /> : <StudentNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <NavigationWrapper />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
