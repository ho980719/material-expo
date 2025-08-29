import { getAllMaterials } from './materialService';
import { getAllZones } from './zoneService';

export interface SyncConfig {
  postgresqlUrl: string;
  apiKey?: string;
}

export interface SyncResult {
  success: boolean;
  message: string;
  zonesCount?: number;
  materialsCount?: number;
  error?: string;
}

export interface SyncProgress {
  stage: 'preparing' | 'zones' | 'materials' | 'completed' | 'error';
  current: number;
  total: number;
  message: string;
}

// PostgreSQL로 데이터 동기화
export const syncToPostgreSQL = async (
  config: SyncConfig,
  onProgress?: (progress: SyncProgress) => void
): Promise<SyncResult> => {
  try {
    onProgress?.({
      stage: 'preparing',
      current: 0,
      total: 100,
      message: '데이터 준비중...'
    });

    // SQLite에서 모든 데이터 가져오기
    const zones = await getAllZones();
    const materials = await getAllMaterials();

    onProgress?.({
      stage: 'zones',
      current: 20,
      total: 100,
      message: `창고 데이터 동기화 중... (${zones.length}개)`
    });

    // 창고 데이터 동기화
    await syncZones(config, zones);

    onProgress?.({
      stage: 'materials',
      current: 60,
      total: 100,
      message: `자재 데이터 동기화 중... (${materials.length}개)`
    });

    // 자재 데이터 동기화
    await syncMaterials(config, materials);

    onProgress?.({
      stage: 'completed',
      current: 100,
      total: 100,
      message: '동기화 완료!'
    });

    return {
      success: true,
      message: '데이터가 성공적으로 동기화되었습니다.',
      zonesCount: zones.length,
      materialsCount: materials.length
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류';
    
    onProgress?.({
      stage: 'error',
      current: 0,
      total: 100,
      message: `동기화 실패: ${errorMessage}`
    });

    return {
      success: false,
      message: '동기화 중 오류가 발생했습니다.',
      error: errorMessage
    };
  }
};

// 창고 데이터를 PostgreSQL로 전송
const syncZones = async (config: SyncConfig, zones: any[]) => {
  const payload = {
    action: 'sync_zones',
    data: zones.map(zone => ({
      id: zone.id,
      name: zone.name,
      memo: zone.memo || null
    }))
  };

  const response = await fetch(`${config.postgresqlUrl}/api/sync`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey && { 'Authorization': `Bearer ${config.apiKey}` })
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`창고 동기화 실패: ${response.status} ${response.statusText}`);
  }

  return await response.json();
};

// 자재 데이터를 PostgreSQL로 전송
const syncMaterials = async (config: SyncConfig, materials: any[]) => {
  const payload = {
    action: 'sync_materials',
    data: materials.map(material => ({
      id: material.id,
      name: material.name,
      quantity: material.quantity,
      zone_id: material.zone_id
    }))
  };

  const response = await fetch(`${config.postgresqlUrl}/api/sync`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey && { 'Authorization': `Bearer ${config.apiKey}` })
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`자재 동기화 실패: ${response.status} ${response.statusText}`);
  }

  return await response.json();
};

// 연결 테스트
export const testConnection = async (config: SyncConfig): Promise<boolean> => {
  try {
    const response = await fetch(`${config.postgresqlUrl}/api/health`, {
      method: 'GET',
      headers: {
        ...(config.apiKey && { 'Authorization': `Bearer ${config.apiKey}` })
      }
    });
    
    return response.ok;
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
};

// 로컬 데이터 내보내기 (JSON 형태)
export const exportLocalData = async () => {
  const zones = await getAllZones();
  const materials = await getAllMaterials();
  
  return {
    timestamp: new Date().toISOString(),
    zones,
    materials,
    metadata: {
      zonesCount: zones.length,
      materialsCount: materials.length,
      exportedAt: new Date().toISOString()
    }
  };
};
