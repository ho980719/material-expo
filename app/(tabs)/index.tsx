import MaterialForm, { MaterialFormValue } from '@/components/forms/MaterialForm';
import { ThemedView } from '@/components/ThemedView';
import DataTable, { Column } from '@/components/ui/DataTable';
import { FAB } from '@/components/ui/FAB';
import ModalCard from '@/components/ui/ModalCard';
import Pagination from '@/components/ui/Pagination';
import Select, { Option } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { createMaterial, deleteMaterial, getMaterialsPaginated, MaterialWithZone, updateMaterial } from '@/lib/services/materialService_safe';
import { getAllZones } from '@/lib/services/zoneService';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MaterialsScreen() {
  const { width } = useWindowDimensions();
  const [q, setQ] = useState('');
  const [zoneFilter, setZoneFilter] = useState<string | number>('');
  const [page, setPage] = useState(1);
  const [materials, setMaterials] = useState<MaterialWithZone[]>([]);
  const [zones, setZones] = useState<Option[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const pageSize = 10;

  // 창고 목록 로드
  const loadZones = async () => {
    try {
      const allZones = await getAllZones();
      const zoneOptions: Option[] = [
        { label: '전체', value: '' },
        ...allZones.map(z => ({ label: z.name, value: z.id }))
      ];
      setZones(zoneOptions);
    } catch (error) {
      console.error('Failed to load zones:', error);
    }
  };

  // 자재 목록 로드
  const loadMaterials = async () => {
    setLoading(true);
    try {
      const result = await getMaterialsPaginated(
        page, 
        pageSize, 
        q || undefined, 
        zoneFilter ? Number(zoneFilter) : undefined
      );
      setMaterials(result.materials);
      setTotal(result.total);
    } catch (error) {
      console.error('Failed to load materials:', error);
      Alert.alert('오류', '자재 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 초기 로드
  useEffect(() => {
    loadZones();
  }, []);

  // 페이지나 검색어 변경 시 데이터 로드
  useEffect(() => {
    loadMaterials();
  }, [page, q, zoneFilter]);

  // 탭 전환 시 상태 초기화 및 재로딩
  useFocusEffect(
    useCallback(() => {
      // on focus: 최신 데이터 로드
      loadMaterials();
      return () => {
        // on blur: 상태 초기화
        setQ('');
        setZoneFilter('');
        setPage(1);
        setEditing(undefined);
        setModalOpen(false);
      };
    }, [])
  );

  const isTablet = width >= 900;
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const columns: Column<MaterialWithZone>[] = [
    { 
      key: 'rowNumber', 
      title: '#', 
      flex: 1, 
      align: 'center',
      render: (item, index) => <Text style={{ color: palette.text }}>{total - ((page - 1) * pageSize) - (index || 0)}</Text>
    },
    { key: 'name', title: '자재 이름', flex: 4 },
    { 
      key: 'zone_name', 
      title: '창고', 
      flex: 2,
      render: (item) => <Text style={{ color: palette.text }}>{item.zone_name || `Zone ${item.zone_id}`}</Text>
    },
  ];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MaterialFormValue | undefined>(undefined);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
    <ThemedView style={{ flex: 1, padding: 16}}>
      <DataTable
        title="자재 목록"
        columns={columns}
        rows={materials}
        headerRight={(
                      <View style={{ 
              flexDirection: 'row', 
              gap: 6, 
              alignItems: 'flex-start',
              width: '100%'
            }}>
              <View style={{ 
                width: isTablet ? 120 : '30%',
                flexShrink: 0
              }}>
                <Select 
                  value={zoneFilter} 
                  onChange={(v) => { setPage(1); setZoneFilter(v); }} 
                  options={zones}
                  searchable={zones.length > 5}
                  searchPlaceholder="창고 검색..."
                />
              </View>
              <View style={{ 
                flex: 1,
                minWidth: 0
              }}>
                <TextField value={q} onChangeText={(t) => { setPage(1); setQ(t); }} placeholder="자재명 검색" />
              </View>
            </View>
        )}
        onRowPress={(row) => { setEditing(row as any); setModalOpen(true); }}
      />

      <Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} />

      <FAB onPress={() => { setEditing(undefined); setModalOpen(true); }} />

      <ModalCard visible={modalOpen} onClose={() => setModalOpen(false)}>
        <MaterialForm
          initial={editing}
          zones={zones}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (v) => {
            try {
              if (editing?.id) {
                // 수정
                await updateMaterial(editing.id, v);
              } else {
                // 새로 추가
                await createMaterial(v);
              }
              setModalOpen(false);
              setEditing(undefined);
              loadMaterials(); // 데이터 새로고침
            } catch (error) {
              console.error('Failed to save material:', error);
              Alert.alert('오류', '자재 저장에 실패했습니다.');
            }
          }}
          onDelete={editing?.id ? () => {
            Alert.alert('삭제 확인', '자재를 삭제하시겠습니까?', [
              { text: '취소', style: 'cancel' },
              {
                text: '삭제',
                style: 'destructive',
                onPress: async () => {
                  try {
                    await deleteMaterial(editing!.id!);
                    setModalOpen(false);
                    setEditing(undefined);
                    loadMaterials();
                  } catch (error) {
                    console.error('Failed to delete material:', error);
                    Alert.alert('오류', '자재 삭제에 실패했습니다.');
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


