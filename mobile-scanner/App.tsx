import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Alert, Vibration, Platform } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatsScreen } from './src/screens/StatsScreen';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { LoginScreen } from './src/screens/LoginScreen';
import { ScannerScreen } from './src/screens/ScannerScreen';

// Update this to your production API URL
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentEventId, setCurrentEventId] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const eventId = await AsyncStorage.getItem('current_event_id');
      if (token) {
        setIsAuthenticated(true);
        if (eventId) {
          setCurrentEventId(eventId);
        }
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/mobile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        await AsyncStorage.setItem('auth_token', data.token || 'authenticated');
        await AsyncStorage.setItem('user_email', email);
        setIsAuthenticated(true);
        return true;
      } else {
        const errorData = await response.json();
        Alert.alert('Login Failed', errorData.error || 'Invalid credentials');
        return false;
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to server');
      return false;
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('current_event_id');
    setIsAuthenticated(false);
    setCurrentEventId(null);
  };

  const handleQRScanned = async (data: string) => {
    try {
      let qrData;
      try {
        qrData = JSON.parse(data);
      } catch {
        // Try as plain hash
        qrData = { hash: data };
      }

      const { ticketId, hash } = qrData;

      if (!ticketId || !hash) {
        Alert.alert('Invalid QR Code', 'QR code format is invalid');
        Vibration.vibrate(400);
        return;
      }

      const email = await AsyncStorage.getItem('user_email');
      const response = await fetch(`${API_URL}/api/tickets/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ticketId, hash }),
        credentials: 'include', // For session-based auth
      });

      const result = await response.json();

      if (result.valid) {
        Alert.alert(
          '✅ Valid Ticket',
          `${result.ticket.eventTitle}\n${result.ticket.venue}`,
          [{ text: 'OK' }]
        );
        Vibration.vibrate(200);
      } else {
        Alert.alert(
          '❌ Invalid Ticket',
          result.error || 'This ticket cannot be used',
          [{ text: 'OK' }]
        );
        Vibration.vibrate([0, 200, 100, 200]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify ticket');
      Vibration.vibrate(400);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need camera permission to scan tickets</Text>
        <Text style={styles.button} onPress={requestPermission}>
          Grant Permission
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <View style={styles.container}>
        <ScannerScreen
          onQRScanned={handleQRScanned}
          onLogout={handleLogout}
          currentEventId={currentEventId}
          onEventSelect={setCurrentEventId}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  message: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  button: {
    color: '#007AFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
