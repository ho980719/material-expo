import { getDatabase } from './database_safe';

export const seedInitialData = async () => {
  const db = await getDatabase();
  
  // 기존 데이터가 있는지 확인
  const existingZones = await db.getFirstAsync('SELECT COUNT(*) as count FROM zone');
  const zoneCount = (existingZones as any)?.count || 0;
  
  if (zoneCount > 0) {
    console.log('데이터가 이미 존재합니다.');
    return;
  }
  
  console.log('초기 데이터를 생성중...');
  
  // Zone 데이터 추가 (postgresql_data.sql 기반)
  const zones = [
    { name: 'A동', memo: '메인 창고' },
    { name: 'B동', memo: '보조 창고' }, 
    { name: 'C동', memo: '냉동 창고' },
    { name: 'D동', memo: '임시 창고' },
    { name: 'E동', memo: null },
    { name: 'F동', memo: '특수 자재 전용' }
  ];
  
  for (const zone of zones) {
    await db.runAsync(
      'INSERT INTO zone (name, memo) VALUES (?, ?)',
      [zone.name, zone.memo]
    );
  }
  
  // Material 데이터 추가 (postgresql_data.sql 기반)
  const materials = [
    { name: '철근 D10', quantity: 100, zone_id: 1 },
    { name: '철근 D13', quantity: 80, zone_id: 1 },
    { name: '철근 D16', quantity: 60, zone_id: 1 },
    { name: '시멘트 포틀랜드', quantity: 50, zone_id: 2 },
    { name: '시멘트 혼합', quantity: 30, zone_id: 2 },
    { name: '모래', quantity: 200, zone_id: 2 },
    { name: '자갈', quantity: 150, zone_id: 2 },
    { name: '벽돌', quantity: 1000, zone_id: 3 },
    { name: '블록', quantity: 500, zone_id: 3 },
    { name: '타일', quantity: 300, zone_id: 3 },
    { name: '페인트 백색', quantity: 20, zone_id: 4 },
    { name: '페인트 회색', quantity: 15, zone_id: 4 },
    { name: '목재 2x4', quantity: 40, zone_id: 5 },
    { name: '목재 2x6', quantity: 25, zone_id: 5 },
    { name: '플라스틱 파이프', quantity: 80, zone_id: 6 },
    { name: '철 파이프', quantity: 45, zone_id: 6 }
  ];
  
  for (const material of materials) {
    await db.runAsync(
      'INSERT INTO material (name, quantity, zone_id) VALUES (?, ?, ?)',
      [material.name, material.quantity, material.zone_id]
    );
  }
  
  console.log('초기 데이터 생성 완료!');
};
