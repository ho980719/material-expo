import { ThemedView } from '@/components/ThemedView';
import { Button } from '@/components/ui/Button';
import Surface from '@/components/ui/Surface';
import { TextField } from '@/components/ui/TextField';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import {
  downloadFromSupabase,
  SyncProgress as SupabaseSyncProgress,
  testSupabaseConnection,
  uploadToSupabase
} from '@/lib/services/supabaseSync';
import { exportLocalData } from '@/lib/services/syncService';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const [supabaseUrl, setSupabaseUrl] = useState('https://zxnkmpoavsbughuidqem.supabase.co');
  const [supabaseKey, setSupabaseKey] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4bmttcG9hdnNidWdodWlkcWVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NzM2MTIsImV4cCI6MjA3MDQ0OTYxMn0.UyNB7mbBPszdQRtorQdVwmM4Optw0KPLZg7j8OWgl9A');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [syncProgress, setSyncProgress] = useState<SupabaseSyncProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  // React Native에서는 ErrorBoundary 사용 권장
  React.useEffect(() => {
    // React Native에서는 전역 에러 핸들러 대신 try-catch 사용
    console.log('Settings screen mounted successfully');
  }, []);

  // Supabase 연결 테스트
  const handleTestConnection = async () => {
    if (!supabaseUrl.trim() || !supabaseKey.trim()) {
      Alert.alert('오류', 'Supabase URL과 Anon Key를 모두 입력해주세요.');
      return;
    }

    setIsTestingConnection(true);
    try {
      const isConnected = await testSupabaseConnection(supabaseUrl.trim(), supabaseKey.trim());
      
      if (isConnected) {
        Alert.alert('성공', 'Supabase 연결이 성공했습니다!');
      } else {
        Alert.alert('실패', 'Supabase에 연결할 수 없습니다. URL과 API 키를 확인해주세요.');
      }
    } catch (error) {
      console.error('Connection test error:', error);
      Alert.alert('오류', '연결 테스트 중 오류가 발생했습니다.');
    } finally {
      setIsTestingConnection(false);
    }
  };

  // Supabase에서 데이터 다운로드
  const handleDownload = async () => {
    if (!supabaseUrl.trim() || !supabaseKey.trim()) {
      Alert.alert('오류', 'Supabase URL과 Anon Key를 입력한 후 연결 테스트를 먼저 해주세요.');
      return;
    }

    Alert.alert(
      '데이터 다운로드',
      'Supabase에서 데이터를 가져와서 로컬 SQLite를 덮어쓰시겠습니까? 기존 로컬 데이터가 삭제됩니다.',
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '다운로드', 
          style: 'destructive',
          onPress: performDownload 
        }
      ]
    );
  };

  const performDownload = async () => {
    setIsDownloading(true);
    setSyncProgress(null);

    try {
      // 연결 설정 확인
      await testSupabaseConnection(supabaseUrl.trim(), supabaseKey.trim());
      
      const result = await downloadFromSupabase((progress) => {
        setSyncProgress(progress);
      });

      if (result.success) {
        Alert.alert(
          '다운로드 완료',
          `창고 ${result.downloadedZones}개, 자재 ${result.downloadedMaterials}개를 성공적으로 가져왔습니다.`
        );
      } else {
        Alert.alert('다운로드 실패', result.message);
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('오류', '다운로드 중 예기치 않은 오류가 발생했습니다.');
    } finally {
      setIsDownloading(false);
      setSyncProgress(null);
    }
  };

  // Supabase로 데이터 업로드
  const handleUpload = async () => {
    if (!supabaseUrl.trim() || !supabaseKey.trim()) {
      Alert.alert('오류', 'Supabase URL과 Anon Key를 입력한 후 연결 테스트를 먼저 해주세요.');
      return;
    }

    Alert.alert(
      '⚠️ 데이터 업로드 확인',
      '정말로 업로드하시겠습니까?\n\n⚠️ 주의: Supabase의 모든 기존 데이터가 삭제되고 현재 로컬 데이터로 완전히 교체됩니다.\n\n이 작업은 되돌릴 수 없습니다!',
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '업로드', 
          style: 'destructive',
          onPress: performUpload 
        }
      ]
    );
  };

  const performUpload = async () => {
    setIsUploading(true);
    setSyncProgress(null);

    try {
      // 연결 설정 확인
      await testSupabaseConnection(supabaseUrl.trim(), supabaseKey.trim());
      
      const result = await uploadToSupabase((progress) => {
        setSyncProgress(progress);
      });

      if (result.success) {
        Alert.alert(
          '업로드 완료',
          `창고 ${result.uploadedZones}개, 자재 ${result.uploadedMaterials}개를 성공적으로 업로드했습니다.`
        );
      } else {
        Alert.alert('업로드 실패', result.message);
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('오류', '업로드 중 예기치 않은 오류가 발생했습니다.');
    } finally {
      setIsUploading(false);
      setSyncProgress(null);
    }
  };

  // 로컬 데이터 내보내기
  const handleExportData = async () => {
    try {
      const data = await exportLocalData();
      const jsonString = JSON.stringify(data, null, 2);
      
      // 웹에서는 다운로드, 앱에서는 클립보드 복사 또는 공유
      if (typeof window !== 'undefined') {
        // 웹 환경
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory-backup-${new Date().getTime()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        Alert.alert('성공', '데이터가 다운로드되었습니다.');
      } else {
        // 모바일 환경 - 클립보드 복사
        Alert.alert(
          '데이터 내보내기',
          `총 ${data.metadata.zonesCount}개 창고, ${data.metadata.materialsCount}개 자재 데이터를 내보냈습니다.\n\n개발자 콘솔에서 확인할 수 있습니다.`
        );
        console.log('Exported data:', jsonString);
      }
    } catch (error) {
      Alert.alert('오류', '데이터 내보내기 중 오류가 발생했습니다.');
    }
  };

  // 에러 발생 시 에러 화면 표시
  if (error) {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ThemedView style={{ flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 18, color: 'red', textAlign: 'center', marginBottom: 16 }}>
            ❌ 설정 화면 오류
          </Text>
          <Text style={{ fontSize: 14, color: palette.icon, textAlign: 'center', marginBottom: 24 }}>
            {error}
          </Text>
          <Button 
            title="다시 시도" 
            onPress={() => setError(null)} 
          />
        </ThemedView>
      </SafeAreaView>
    );
  }

  try {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ThemedView style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1, padding: 16 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 24, color: palette.text }}>
            설정
          </Text>

          {/* Supabase 동기화 설정 */}
          <Surface style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 16, color: palette.text }}>
              Supabase 동기화
            </Text>
            
            <View style={{ gap: 12 }}>
              <View style={{ height: 0, width: 0, overflow: 'hidden' }}>
                <TextField
                  label="Supabase Project URL"
                  value={supabaseUrl}
                  onChangeText={setSupabaseUrl}
                  autoCapitalize="none"
                  keyboardType="url"
                />
                
                <TextField
                  label="Supabase Anon Key"
                  value={supabaseKey}
                  onChangeText={setSupabaseKey}
                  autoCapitalize="none"
                  secureTextEntry
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button
                    title="연결 테스트"
                    variant="outlined"
                    onPress={handleTestConnection}
                    loading={isTestingConnection}
                  />
                </View>
              </View>

                             <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                 <View style={{ flex: 1 }}>
                   <Button
                     title="다운로드"
                     variant="outlined"
                     onPress={handleDownload}
                     loading={isDownloading}
                   />
                 </View>
                 <View style={{ flex: 1 }}>
                   <Button
                     title="업로드"
                     onPress={handleUpload}
                     loading={isUploading}
                   />
                 </View>
               </View>

              {/* 동기화 진행률 */}
              {syncProgress && (
                <View style={{ marginTop: 12, padding: 12, backgroundColor: palette.icon + '11', borderRadius: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '500', color: palette.text }}>
                    {syncProgress.message}
                  </Text>
                  <View style={{ 
                    marginTop: 8, 
                    height: 4, 
                    backgroundColor: '#e0e0e0', 
                    borderRadius: 2,
                    overflow: 'hidden'
                  }}>
                    <View style={{ 
                      height: '100%', 
                      backgroundColor: '#4caf50', 
                      width: `${(syncProgress.current / syncProgress.total) * 100}%`
                    }} />
                  </View>
                  <Text style={{ fontSize: 12, color: palette.icon, marginTop: 4 }}>
                    {Math.round((syncProgress.current / syncProgress.total) * 100)}%
                  </Text>
                </View>
              )}

                             <View style={{ marginTop: 8, padding: 12, backgroundColor: '#e3f2fd', borderRadius: 8 }}>
                 <Text style={{ fontSize: 12, color: '#1976d2' }}>
                   💡 <Text style={{ fontWeight: '500' }}>팁:</Text> 다운로드는 Supabase → SQLite로 동기화합니다.
                 </Text>
               </View>
               
               <View style={{ marginTop: 8, padding: 12, backgroundColor: '#ffebee', borderRadius: 8 }}>
                 <Text style={{ fontSize: 12, color: '#d32f2f' }}>
                   🚨 <Text style={{ fontWeight: '500' }}>경고:</Text> 업로드는 Supabase의 기존 데이터를 완전히 덮어씁니다! 신중히 사용하세요.
                 </Text>
               </View>
            </View>
          </Surface>

          {/* 데이터 내보내기 */}
          <Surface style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 16, color: palette.text }}>
              데이터 내보내기
            </Text>
            
            <Text style={{ fontSize: 14, color: palette.icon, marginBottom: 12 }}>
              로컬 SQLite 데이터를 JSON 파일로 내보냅니다.
            </Text>
            
            <Button
              title="데이터 내보내기"
              variant="outlined"
              onPress={handleExportData}
            />
          </Surface>

          {/* 정보 */}
          <Surface>
            <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 16, color: palette.text }}>
              앱 정보
            </Text>
            
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, color: palette.text }}>
                <Text style={{ fontWeight: '500' }}>버전:</Text> 1.0.0
              </Text>
              <Text style={{ fontSize: 14, color: palette.text }}>
                <Text style={{ fontWeight: '500' }}>로컬 DB:</Text> SQLite (IndexedDB on Application)
              </Text>
              <Text style={{ fontSize: 14, color: palette.text }}>
                <Text style={{ fontWeight: '500' }}>클라우드 DB:</Text> Supabase PostgreSQL
              </Text>
              <Text style={{ fontSize: 14, color: palette.text }}>
                <Text style={{ fontWeight: '500' }}>동기화:</Text> 양방향 수동 동기화
              </Text>
            </View>
          </Surface>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
  } catch (renderError) {
    console.error('Settings render error:', renderError);
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ThemedView style={{ flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 18, color: 'red', textAlign: 'center', marginBottom: 16 }}>
            💥 화면 렌더링 오류
          </Text>
          <Text style={{ fontSize: 14, color: palette.icon, textAlign: 'center' }}>
            설정 화면을 불러오는 중 문제가 발생했습니다.
          </Text>
        </ThemedView>
      </SafeAreaView>
    );
  }
}
