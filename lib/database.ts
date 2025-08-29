import * as SQLite from 'expo-sqlite';

// 데이터베이스 초기화
export const initDatabase = async () => {
  const db = await SQLite.openDatabaseAsync('inventory.db');
  
  // zone 테이블 생성
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS zone (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      memo TEXT
    );
  `);

  // material 테이블 생성 
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS material (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      zone_id INTEGER NOT NULL,
      FOREIGN KEY (zone_id) REFERENCES zone (id)
    );
  `);

  // 인덱스 생성 (PostgreSQL DDL과 동일)
  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_material_name ON material (name);
    CREATE INDEX IF NOT EXISTS idx_material_zone_id ON material (zone_id);
    CREATE INDEX IF NOT EXISTS idx_zone_name ON zone (name);
  `);

  return db;
};

// 데이터베이스 인스턴스 가져오기
export const getDatabase = async () => {
  return await SQLite.openDatabaseAsync('inventory.db');
};
