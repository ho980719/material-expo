import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initializingPromise: Promise<SQLite.SQLiteDatabase> | null = null;

// 안전한 데이터베이스 초기화
export const initDatabase = async () => {
  try {
    if (dbInstance) return dbInstance;
    if (initializingPromise) return await initializingPromise;

    console.log('=== Database Init Start ===');
    console.log('Platform:', Platform.OS);

    const openAndMigrate = async () => {
      const db = await SQLite.openDatabaseAsync('inventory.db');
      console.log('Database opened successfully');
    
    // Android/웹에서 IndexedDB 관련 이슈 체크
    if (Platform.OS === 'web' || Platform.OS === 'android') {
      console.log('Using IndexedDB backend');
    }
    
    // zone 테이블 생성 (한 번에 하나씩)
    try {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS zone (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          memo TEXT
        );
      `);
      console.log('Zone table created successfully');
    } catch (error) {
      console.error('Zone table creation failed:', error);
      throw error;
    }

    // material 테이블 생성
    try {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS material (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          quantity INTEGER NOT NULL DEFAULT 0,
          zone_id INTEGER NOT NULL
        );
      `);
      console.log('Material table created successfully');
    } catch (error) {
      console.error('Material table creation failed:', error);
      throw error;
    }

    // 인덱스 생성 (IndexedDB에서 문제될 수 있음)
    try {
      await db.execAsync(`CREATE INDEX IF NOT EXISTS idx_material_name ON material (name);`);
      await db.execAsync(`CREATE INDEX IF NOT EXISTS idx_material_zone_id ON material (zone_id);`);
      await db.execAsync(`CREATE INDEX IF NOT EXISTS idx_zone_name ON zone (name);`);
      console.log('Indexes created successfully');
    } catch (error) {
      console.warn('Index creation failed (non-critical):', error);
      // 인덱스 실패는 치명적이지 않음
    }

      dbInstance = db;
      console.log('=== Database Init Complete ===');
      return db;
    };

    initializingPromise = openAndMigrate();
    const result = await initializingPromise;
    initializingPromise = null;
    return result;
  } catch (error: any) {
    console.error('=== Database Init Failed ===', error);
    initializingPromise = null;
    throw error;
  }
};

// 안전한 데이터베이스 인스턴스 가져오기
export const getDatabase = async () => {
  try {
    if (dbInstance) {
      return dbInstance;
    }
    return await initDatabase();
  } catch (error: any) {
    console.error('Failed to get database:', error);
    throw error;
  }
};

// 데이터베이스 연결 상태 체크
export const checkDatabaseHealth = async () => {
  try {
    const db = await getDatabase();
    
    // 간단한 쿼리로 연결 테스트
    const result = await db.getFirstAsync('SELECT 1 as test');
    console.log('Database health check:', result);
    
    // 테이블 존재 여부 확인
    const zones = await db.getFirstAsync(`
      SELECT name FROM sqlite_master WHERE type='table' AND name='zone'
    `);
    const materials = await db.getFirstAsync(`
      SELECT name FROM sqlite_master WHERE type='table' AND name='material'
    `);
    
    console.log('Tables exist - Zone:', !!zones, 'Material:', !!materials);
    
    return {
      connected: true,
      tablesExist: !!zones && !!materials
    };
  } catch (error: any) {
    console.error('Database health check failed:', error);
    return {
      connected: false,
      tablesExist: false,
      error: error.message
    };
  }
};
