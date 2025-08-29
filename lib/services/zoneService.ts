import { getDatabase } from '../database_safe';

export interface Zone {
  id: number;
  name: string;
  memo?: string;
}

export interface ZoneInsert {
  name: string;
  memo?: string;
}

// 모든 창고 조회
export const getAllZones = async (): Promise<Zone[]> => {
  const db = await getDatabase();
  const result = await db.getAllAsync('SELECT * FROM zone ORDER BY name');
  return result as Zone[];
};

// 창고 검색
export const searchZones = async (searchTerm: string): Promise<Zone[]> => {
  const db = await getDatabase();
  const result = await db.getAllAsync(
    'SELECT * FROM zone WHERE name LIKE ? ORDER BY name',
    [`%${searchTerm}%`]
  );
  return result as Zone[];
};

// 창고 페이징 조회
export const getZonesPaginated = async (
  page: number, 
  pageSize: number, 
  searchTerm?: string
): Promise<{ zones: Zone[]; total: number }> => {
  const db = await getDatabase();
  const offset = (page - 1) * pageSize;
  
  let whereClause = '';
  let params: any[] = [];
  
  if (searchTerm) {
    whereClause = 'WHERE name LIKE ?';
    params.push(`%${searchTerm}%`);
  }
  
  // 총 개수 조회
  const countResult = await db.getFirstAsync(
    `SELECT COUNT(*) as count FROM zone ${whereClause}`,
    params
  );
  const total = (countResult as any)?.count || 0;
  
  // 페이징된 데이터 조회
  const zones = await db.getAllAsync(
    `SELECT * FROM zone ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, pageSize, offset]
  );
  
  return { zones: zones as Zone[], total };
};

// 창고 추가
export const createZone = async (zone: ZoneInsert): Promise<number> => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO zone (name, memo) VALUES (?, ?)',
    [zone.name, zone.memo || null]
  );
  return result.lastInsertRowId;
};

// 창고 수정
export const updateZone = async (id: number, zone: ZoneInsert): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE zone SET name = ?, memo = ? WHERE id = ?',
    [zone.name, zone.memo || null, id]
  );
};

// 창고 삭제
export const deleteZone = async (id: number): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM zone WHERE id = ?', [id]);
};

// ID로 창고 조회
export const getZoneById = async (id: number): Promise<Zone | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync('SELECT * FROM zone WHERE id = ?', [id]);
  return result as Zone | null;
};
