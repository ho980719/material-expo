import { getDatabase } from '../database_safe';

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

// 안전한 데이터베이스 작업 wrapper
const safeDbOperation = async <T>(operation: () => Promise<T>, operationName: string): Promise<T> => {
  try {
    console.log(`=== ${operationName} Start ===`);
    const db = await getDatabase();
    
    if (!db) {
      throw new Error('Database instance is null');
    }
    
    const result = await operation();
    console.log(`=== ${operationName} Success ===`);
    return result;
  } catch (error) {
    console.error(`=== ${operationName} Failed ===`, error);
    throw error;
  }
};

// 모든 자재 조회 (창고명 포함)
export const getAllMaterials = async (): Promise<MaterialWithZone[]> => {
  return safeDbOperation(async () => {
    const db = await getDatabase();
    const result = await db.getAllAsync(`
      SELECT m.*, z.name as zone_name 
      FROM material m 
      LEFT JOIN zone z ON m.zone_id = z.id 
      ORDER BY m.id DESC
    `);
    return result as MaterialWithZone[];
  }, 'getAllMaterials');
};

// 자재 페이징 조회
export const getMaterialsPaginated = async (
  page: number,
  pageSize: number,
  searchTerm?: string,
  zoneId?: number
): Promise<{ materials: MaterialWithZone[]; total: number }> => {
  return safeDbOperation(async () => {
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
    
    // 총 개수 조회 (숫자 변환 보장)
    const countResult = await db.getFirstAsync(
      `SELECT COUNT(1) AS count
       FROM material m
       LEFT JOIN zone z ON m.zone_id = z.id
       ${whereClause}`,
      params
    );
    const total = Number((countResult as any)?.count ?? 0);
    
    // 페이징된 데이터 조회 (명시적 컬럼 + COALESCE로 null 대비)
    const materials = await db.getAllAsync(
      `SELECT m.id, m.name, m.quantity, m.zone_id,
              COALESCE(z.name, '') AS zone_name
       FROM material m
       LEFT JOIN zone z ON m.zone_id = z.id
       ${whereClause}
       ORDER BY m.id DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );
    
    return { materials: materials as MaterialWithZone[], total };
  }, 'getMaterialsPaginated');
};

// 자재 추가
export const createMaterial = async (material: MaterialInsert): Promise<number> => {
  return safeDbOperation(async () => {
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO material (name, quantity, zone_id) VALUES (?, ?, ?)',
      [material.name, material.quantity, material.zone_id]
    );
    return result.lastInsertRowId;
  }, 'createMaterial');
};

// 자재 수정
export const updateMaterial = async (id: number, material: MaterialInsert): Promise<void> => {
  return safeDbOperation(async () => {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE material SET name = ?, quantity = ?, zone_id = ? WHERE id = ?',
      [material.name, material.quantity, material.zone_id, id]
    );
  }, 'updateMaterial');
};

// 자재 삭제
export const deleteMaterial = async (id: number): Promise<void> => {
  return safeDbOperation(async () => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM material WHERE id = ?', [id]);
  }, 'deleteMaterial');
};

// ID로 자재 조회
export const getMaterialById = async (id: number): Promise<Material | null> => {
  return safeDbOperation(async () => {
    const db = await getDatabase();
    const result = await db.getFirstAsync('SELECT * FROM material WHERE id = ?', [id]);
    return result as Material | null;
  }, 'getMaterialById');
};
