import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function TreatmentTestScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F1E8' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        Treatment Screen Test
      </Text>
      <Text style={{ fontSize: 16, marginBottom: 20, textAlign: 'center', paddingHorizontal: 20 }}>
        If you can see this, the route is working!
      </Text>
      <Pressable
        onPress={() => router.back()}
        style={{
          backgroundColor: '#5D4E37',
          paddingVertical: 12,
          paddingHorizontal: 24,
          borderRadius: 8,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>
          Go Back
        </Text>
      </Pressable>
    </View>
  );
}
