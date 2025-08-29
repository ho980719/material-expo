import { getDatabase } from '../database_safe';
import { createDynamicSupabaseClient, getSupabaseClient } from '../supabase';
import { getAllMaterials } from './materialService';
import { getAllZones } from './zoneService';

export interface SyncProgress {
  stage: 'connecting' | 'downloading' | 'clearing' | 'zones' | 'materials' | 'uploading' | 'completed' | 'error';
  current: number;
  total: number;
  message: string;
}

export interface SyncResult {
  success: boolean;
  message: string;
  downloadedZones?: number;
  downloadedMaterials?: number;
  uploadedZones?: number;
  uploadedMaterials?: number;
  error?: string;
}

// Supabase에서 SQLite로 데이터 가져오기 (다운로드)
export const downloadFromSupabase = async (
  onProgress?: (progress: SyncProgress) => void
): Promise<SyncResult> => {
  try {
    onProgress?.({
      stage: 'connecting',
      current: 0,
      total: 100,
      message: 'Supabase에 연결 중...'
    });

    // Supabase에서 데이터 가져오기
    onProgress?.({
      stage: 'downloading',
      current: 20,
      total: 100,
      message: 'Supabase 데이터 다운로드 중...'
    });

    const client = getSupabaseClient();
    const [zonesResponse, materialsResponse] = await Promise.all([
      client.from('zone').select('*').order('id'),
      client.from('material').select('*').order('id')
    ]);

    if (zonesResponse.error) {
      throw new Error(`창고 데이터 가져오기 실패: ${zonesResponse.error.message}`);
    }
    if (materialsResponse.error) {
      throw new Error(`자재 데이터 가져오기 실패: ${materialsResponse.error.message}`);
    }

    const zones = zonesResponse.data || [];
    const materials = materialsResponse.data || [];

    onProgress?.({
      stage: 'clearing',
      current: 40,
      total: 100,
      message: '로컬 데이터 초기화 중...'
    });

    // 로컬 SQLite 데이터 초기화
    const db = await getDatabase();
    await db.runAsync('DELETE FROM material');
    await db.runAsync('DELETE FROM zone');
    await db.runAsync('DELETE FROM sqlite_sequence WHERE name IN ("zone", "material")');
    
    // AUTOINCREMENT 시퀀스 초기화 (명시적 ID 삽입을 위해)
    await db.runAsync('UPDATE sqlite_sequence SET seq = 0 WHERE name = "zone"');
    await db.runAsync('UPDATE sqlite_sequence SET seq = 0 WHERE name = "material"');

    onProgress?.({
      stage: 'zones',
      current: 60,
      total: 100,
      message: `창고 데이터 저장 중... (${zones.length}개)`
    });

    // 창고 데이터 저장 (ID 포함)
    for (const zone of zones) {
      await db.runAsync(
        'INSERT INTO zone (id, name, memo) VALUES (?, ?, ?)',
        [zone.id, zone.name, zone.memo === 'null' || zone.memo === null ? null : zone.memo]
      );
    }

    onProgress?.({
      stage: 'materials',
      current: 80,
      total: 100,
      message: `자재 데이터 저장 중... (${materials.length}개)`
    });

    // 자재 데이터 저장 (ID 포함)
    for (const material of materials) {
      await db.runAsync(
        'INSERT INTO material (id, name, quantity, zone_id) VALUES (?, ?, ?, ?)',
        [material.id, material.name, material.quantity, material.zone_id]
      );
    }

    // AUTOINCREMENT 시퀀스를 최대 ID로 업데이트 (향후 추가되는 데이터 충돌 방지)
    if (zones.length > 0) {
      const maxZoneId = Math.max(...zones.map(z => z.id));
      await db.runAsync('UPDATE sqlite_sequence SET seq = ? WHERE name = "zone"', [maxZoneId]);
    }
    if (materials.length > 0) {
      const maxMaterialId = Math.max(...materials.map(m => m.id));
      await db.runAsync('UPDATE sqlite_sequence SET seq = ? WHERE name = "material"', [maxMaterialId]);
    }

    onProgress?.({
      stage: 'completed',
      current: 100,
      total: 100,
      message: '다운로드 완료!'
    });

    return {
      success: true,
      message: 'Supabase 데이터를 성공적으로 가져왔습니다.',
      downloadedZones: zones.length,
      downloadedMaterials: materials.length
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류';
    
    onProgress?.({
      stage: 'error',
      current: 0,
      total: 100,
      message: `다운로드 실패: ${errorMessage}`
    });

    return {
      success: false,
      message: '다운로드 중 오류가 발생했습니다.',
      error: errorMessage
    };
  }
};

// SQLite에서 Supabase로 데이터 업로드
export const uploadToSupabase = async (
  onProgress?: (progress: SyncProgress) => void
): Promise<SyncResult> => {
  try {
    onProgress?.({
      stage: 'connecting',
      current: 0,
      total: 100,
      message: 'Supabase에 연결 중...'
    });

    // 로컬 데이터 가져오기
    const zones = await getAllZones();
    const materials = await getAllMaterials();

    onProgress?.({
      stage: 'clearing',
      current: 20,
      total: 100,
      message: 'Supabase 데이터 초기화 중...'
    });

    // Supabase 데이터 초기화 (주의: 모든 데이터 삭제됨)
    const client = getSupabaseClient();
    await client.from('material').delete().gte('id', 0);
    await client.from('zone').delete().gte('id', 0);

    onProgress?.({
      stage: 'zones',
      current: 50,
      total: 100,
      message: `창고 데이터 업로드 중... (${zones.length}개)`
    });

    // 창고 데이터 업로드 (ID 포함)
    if (zones.length > 0) {
      const zoneInserts = zones.map(zone => ({
        id: zone.id,
        name: zone.name,
        memo: zone.memo
      }));
      
      const { error: zoneError } = await client
        .from('zone')
        .insert(zoneInserts);
      
      if (zoneError) {
        throw new Error(`창고 데이터 업로드 실패: ${zoneError.message}`);
      }
    }

    onProgress?.({
      stage: 'materials',
      current: 80,
      total: 100,
      message: `자재 데이터 업로드 중... (${materials.length}개)`
    });

    // 자재 데이터 업로드 (ID 포함)
    if (materials.length > 0) {
      const materialInserts = materials.map(material => ({
        id: material.id,
        name: material.name,
        quantity: material.quantity,
        zone_id: material.zone_id
      }));
      
      const { error: materialError } = await client
        .from('material')
        .insert(materialInserts);
      
      if (materialError) {
        throw new Error(`자재 데이터 업로드 실패: ${materialError.message}`);
      }
    }

    onProgress?.({
      stage: 'completed',
      current: 100,
      total: 100,
      message: '업로드 완료!'
    });

    return {
      success: true,
      message: '로컬 데이터를 Supabase에 성공적으로 업로드했습니다.',
      uploadedZones: zones.length,
      uploadedMaterials: materials.length
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류';
    
    onProgress?.({
      stage: 'error',
      current: 0,
      total: 100,
      message: `업로드 실패: ${errorMessage}`
    });

    return {
      success: false,
      message: '업로드 중 오류가 발생했습니다.',
      error: errorMessage
    };
  }
};

// 양방향 동기화 (Supabase가 마스터)
export const syncWithSupabase = async (
  direction: 'download' | 'upload' | 'bidirectional' = 'download',
  onProgress?: (progress: SyncProgress) => void
): Promise<SyncResult> => {
  if (direction === 'download') {
    return await downloadFromSupabase(onProgress);
  } else if (direction === 'upload') {
    return await uploadToSupabase(onProgress);
  } else {
    // bidirectional: 먼저 다운로드, 그 다음 업로드
    const downloadResult = await downloadFromSupabase(onProgress);
    if (!downloadResult.success) {
      return downloadResult;
    }
    return await uploadToSupabase(onProgress);
  }
};

// Supabase 연결 테스트
export const testSupabaseConnection = async (url?: string, key?: string): Promise<boolean> => {
  try {
    let client;
    if (url && key) {
      // 새로운 클라이언트로 테스트
      client = createDynamicSupabaseClient(url, key);
    } else {
      // 기존 클라이언트로 테스트
      client = getSupabaseClient();
    }
    
    const { data, error } = await client.from('zone').select('count').limit(1);
    console.log('connection response : ', data, error);
    return !error;
  } catch (error) {
    console.error('Supabase connection test failed:', error);
    return false;
  }
};
