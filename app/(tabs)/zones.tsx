import ZoneForm, { ZoneFormValue } from '@/components/forms/ZoneForm';
import { ThemedView } from '@/components/ThemedView';
import DataTable, { Column } from '@/components/ui/DataTable';
import { FAB } from '@/components/ui/FAB';
import ModalCard from '@/components/ui/ModalCard';
import Pagination from '@/components/ui/Pagination';
import { TextField } from '@/components/ui/TextField';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { createZone, deleteZone, getZonesPaginated, updateZone, Zone } from '@/lib/services/zoneService';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ZonesScreen() {
  const { width } = useWindowDimensions();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [zones, setZones] = useState<Zone[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const pageSize = 10;

  // 데이터 로드
  const loadZones = async () => {
    setLoading(true);
    try {
      const result = await getZonesPaginated(page, pageSize, q || undefined);
      setZones(result.zones);
      setTotal(result.total);
    } catch (error) {
      console.error('Failed to load zones:', error);
      Alert.alert('오류', '창고 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 페이지나 검색어 변경 시 데이터 로드
  useEffect(() => {
    loadZones();
  }, [page, q]);

  // 탭 전환 시 상태 초기화 및 재로딩
  useFocusEffect(
    useCallback(() => {
      loadZones();
      return () => {
        setQ('');
        setPage(1);
        setEditing(undefined);
        setModalOpen(false);
      };
    }, [])
  );

  const isTablet = width >= 900;
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const columns: Column<Zone>[] = [
    { 
      key: 'rowNumber', 
      title: '#', 
      flex: 1, 
      align: 'center',
      render: (item, index) => <Text style={{ color: palette.text }}>{total - ((page - 1) * pageSize) - (index || 0)}</Text>
    },
    { key: 'name', title: '창고 이름', flex: 3 },
    { 
      key: 'memo', 
      title: '메모', 
      flex: 4,
      render: (item) => <Text style={{ color: item.memo ? palette.text : palette.icon }}>{item.memo || '메모 없음'}</Text>
    },
  ];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ZoneFormValue | undefined>(undefined);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
    <ThemedView style={{ flex: 1, padding: 16 }}>
      <DataTable
        title="창고 목록"
        columns={columns}
        rows={zones}
        headerRight={(
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <View style={{ width: isTablet ? 560 : 260 }}>
              <TextField value={q} onChangeText={(t) => { setPage(1); setQ(t); }} placeholder="창고명 검색" />
            </View>
          </View>
        )}
        onRowPress={(row) => { setEditing(row as any); setModalOpen(true); }}
      />

      <Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} />

      <FAB onPress={() => { setEditing(undefined); setModalOpen(true); }} />

      <ModalCard visible={modalOpen} onClose={() => setModalOpen(false)}>
        <ZoneForm
          initial={editing}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (v) => {
            try {
              const zoneData = {
                name: v.name,
                memo: v.memo || undefined
              };
              
              if (editing?.id) {
                // 수정
                await updateZone(editing.id, zoneData);
              } else {
                // 새로 추가
                await createZone(zoneData);
              }
              setModalOpen(false);
              setEditing(undefined);
              loadZones(); // 데이터 새로고침
            } catch (error) {
              console.error('Failed to save zone:', error);
              Alert.alert('오류', '창고 저장에 실패했습니다.');
            }
          }}
          onDelete={editing?.id ? () => {
            Alert.alert('삭제 확인', '창고를 삭제하시겠습니까?', [
              { text: '취소', style: 'cancel' },
              {
                text: '삭제',
                style: 'destructive',
                onPress: async () => {
                  try {
                    await deleteZone(editing!.id!);
                    setModalOpen(false);
                    setEditing(undefined);
                    loadZones();
                  } catch (error) {
                    console.error('Failed to delete zone:', error);
                    Alert.alert('오류', '창고 삭제에 실패했습니다.');
                  }
                }
              }
            ]);
          } : undefined}
        />
      </ModalCard>
    </ThemedView>
    </SafeAreaView>
  );
}


