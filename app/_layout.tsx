import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/useColorScheme';
import { initDatabase } from '@/lib/database_safe';
import { seedInitialData } from '@/lib/seedData';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // 데이터베이스 초기화 및 초기 데이터 생성
  useEffect(() => {
    const setupDatabase = async () => {
      try {
        console.log('=== App Database Setup Start ===');
        
        // 안전한 데이터베이스 초기화
        const db = await initDatabase();
        console.log('Database initialized successfully');
        
        // 초기 데이터 시드
        await seedInitialData();
        console.log('Initial data seeded successfully');
        
        console.log('=== App Database Setup Complete ===');
      } catch (error) {
        console.error('=== Database setup failed ===', error);
        // 앱 크래시 방지를 위해 에러만 로깅
      }
    };
    
    // 약간의 지연을 두고 초기화 (Android에서 안정성 향상)
    const timer = setTimeout(setupDatabase, 100);
    return () => clearTimeout(timer);
  }, []);

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
