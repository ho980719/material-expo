import { getDatabase } from '../database';

export interface Material {
  id: number;
  name: string;
  quantity: number;
  zone_id: number;
}

export interface MaterialInsert {
  name: string;
  quantity: number;
  zone_id: number;
}

export interface MaterialWithZone extends Material {
  zone_name: string;
}

// 모든 자재 조회 (창고명 포함)
export const getAllMaterials = async (): Promise<MaterialWithZone[]> => {
  const db = await getDatabase();
  const result = await db.getAllAsync(`
    SELECT m.*, z.name as zone_name 
    FROM material m 
    LEFT JOIN zone z ON m.zone_id = z.id 
    ORDER BY m.name
  `);
  return result as MaterialWithZone[];
};

// 자재 검색 및 필터링
export const searchMaterials = async (
  searchTerm?: string,
  zoneId?: number
): Promise<MaterialWithZone[]> => {
  const db = await getDatabase();
  let whereClause = '';
  const params: any[] = [];
  
  const conditions: string[] = [];
  
  if (searchTerm) {
    conditions.push('m.name LIKE ?');
    params.push(`%${searchTerm}%`);
  }
  
  if (zoneId) {
    conditions.push('m.zone_id = ?');
    params.push(zoneId);
  }
  
  if (conditions.length > 0) {
    whereClause = 'WHERE ' + conditions.join(' AND ');
  }
  
  const result = await db.getAllAsync(`
    SELECT m.*, z.name as zone_name 
    FROM material m 
    LEFT JOIN zone z ON m.zone_id = z.id 
    ${whereClause}
    ORDER BY m.name
  `, params);
  
  return result as MaterialWithZone[];
};

// 자재 페이징 조회
export const getMaterialsPaginated = async (
  page: number,
  pageSize: number,
  searchTerm?: string,
  zoneId?: number
): Promise<{ materials: MaterialWithZone[]; total: number }> => {
  const db = await getDatabase();
  const offset = (page - 1) * pageSize;
  
  let whereClause = '';
  const params: any[] = [];
  const conditions: string[] = [];
  
  if (searchTerm) {
    conditions.push('m.name LIKE ?');
    params.push(`%${searchTerm}%`);
  }
  
  if (zoneId) {
    conditions.push('m.zone_id = ?');
    params.push(zoneId);
  }
  
  if (conditions.length > 0) {
    whereClause = 'WHERE ' + conditions.join(' AND ');
  }
  
  // 총 개수 조회
  const countResult = await db.getFirstAsync(`
    SELECT COUNT(*) as count 
    FROM material m 
    LEFT JOIN zone z ON m.zone_id = z.id 
    ${whereClause}
  `, params);
  const total = (countResult as any)?.count || 0;
  
  // 페이징된 데이터 조회
  const materials = await db.getAllAsync(`
    SELECT m.*, z.name as zone_name 
    FROM material m 
    LEFT JOIN zone z ON m.zone_id = z.id 
    ${whereClause}
    ORDER BY m.id DESC 
    LIMIT ? OFFSET ?
  `, [...params, pageSize, offset]);
  
  return { materials: materials as MaterialWithZone[], total };
};

// 자재 추가
export const createMaterial = async (material: MaterialInsert): Promise<number> => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO material (name, quantity, zone_id) VALUES (?, ?, ?)',
    [material.name, material.quantity, material.zone_id]
  );
  return result.lastInsertRowId;
};

// 자재 수정
export const updateMaterial = async (id: number, material: MaterialInsert): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE material SET name = ?, quantity = ?, zone_id = ? WHERE id = ?',
    [material.name, material.quantity, material.zone_id, id]
  );
};

// 자재 삭제
export const deleteMaterial = async (id: number): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM material WHERE id = ?', [id]);
};

// ID로 자재 조회
export const getMaterialById = async (id: number): Promise<Material | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync('SELECT * FROM material WHERE id = ?', [id]);
  return result as Material | null;
};
