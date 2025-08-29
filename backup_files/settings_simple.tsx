import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 24 }}>
          설정
        </Text>
        <Text style={{ fontSize: 16, color: '#666' }}>
          설정 화면을 안전하게 로드했습니다.
        </Text>
      </View>
    </SafeAreaView>
  );
}
