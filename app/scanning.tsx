import { styles } from '@/styles/scanning.styles';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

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
