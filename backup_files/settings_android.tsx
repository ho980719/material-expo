import { ThemedView } from '@/components/ThemedView';
import { Button } from '@/components/ui/Button';
import Surface from '@/components/ui/Surface';
import React, { useState } from 'react';
import { Alert, Platform, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const [isAndroid] = useState(Platform.OS === 'android');

  // Android에서만 실행되는 안전한 테스트
  const handleAndroidTest = () => {
    try {
      Alert.alert('Android 테스트', 'Android에서 정상 동작합니다!');
    } catch (error) {
      console.error('Android test error:', error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ThemedView style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1, padding: 16 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 24 }}>
            설정 ({Platform.OS})
          </Text>

          <Surface style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 16 }}>
              플랫폼 정보
            </Text>
            <Text style={{ marginBottom: 8 }}>OS: {Platform.OS}</Text>
            <Text style={{ marginBottom: 8 }}>Version: {Platform.Version}</Text>
            <Text style={{ marginBottom: 16 }}>
              Android: {isAndroid ? '✅' : '❌'}
            </Text>
            
            <Button 
              title="Android 테스트" 
              onPress={handleAndroidTest}
            />
          </Surface>

          <Surface style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 16 }}>
              환경 변수 테스트
            </Text>
            <Text style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
              Supabase URL: {process.env.EXPO_PUBLIC_SUPABASE_URL ? '✅ 있음' : '❌ 없음'}
            </Text>
            <Text style={{ fontSize: 12, color: '#666' }}>
              Supabase Key: {process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? '✅ 있음' : '❌ 없음'}
            </Text>
          </Surface>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
