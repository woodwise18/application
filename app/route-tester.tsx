import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

export default function RouteTesterScreen() {
  const [results, setResults] = useState<string[]>([]);

  const testRoute = (route: string) => {
    try {
      setResults(prev => [...prev, `Testing ${route}...`]);
      router.push(route as any);
      setResults(prev => [...prev, `✅ ${route} - SUCCESS`]);
    } catch (error) {
      setResults(prev => [...prev, `❌ ${route} - FAILED: ${error}`]);
    }
  };

  const routes = [
    '/treatment',
    '/treatment-test',
    '/edit-profile',
    '/settings',
    '/scan-result',
    '/(tabs)',
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F5F1E8' }}>
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
          Route Tester
        </Text>
        
        <Text style={{ fontSize: 14, marginBottom: 20, color: '#666' }}>
          Test which routes are working in your app
        </Text>

        {routes.map((route) => (
          <Pressable
            key={route}
            onPress={() => testRoute(route)}
            style={{
              backgroundColor: '#5D4E37',
              padding: 16,
              borderRadius: 8,
              marginBottom: 12,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>
              Test: {route}
            </Text>
          </Pressable>
        ))}

        <Pressable
          onPress={() => setResults([])}
          style={{
            backgroundColor: '#999',
            padding: 16,
            borderRadius: 8,
            marginTop: 20,
            marginBottom: 20,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600', textAlign: 'center' }}>
            Clear Results
          </Text>
        </Pressable>

        <View style={{ backgroundColor: '#FFF', padding: 16, borderRadius: 8 }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 12 }}>
            Results:
          </Text>
          {results.length === 0 ? (
            <Text style={{ color: '#999' }}>No tests run yet</Text>
          ) : (
            results.map((result, index) => (
              <Text key={index} style={{ fontSize: 12, marginBottom: 4, fontFamily: 'monospace' }}>
                {result}
              </Text>
            ))
          )}
        </View>

        <Pressable
          onPress={() => router.back()}
          style={{
            backgroundColor: '#5D4E37',
            padding: 16,
            borderRadius: 8,
            marginTop: 20,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600', textAlign: 'center' }}>
            Go Back
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
