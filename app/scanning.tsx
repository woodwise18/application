import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { router } from 'expo-router';

export default function ScanningScreen() {
  useEffect(() => {
    // Simulate AI scanning for 3 seconds, then navigate to results
    const timer = setTimeout(() => {
      router.replace('/scan-result');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.content}>
        <ActivityIndicator size="large" color="#6B5744" />
        <Text style={styles.text}>AI is scanning the Image</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 20,
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
});
