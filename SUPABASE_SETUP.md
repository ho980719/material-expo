# Supabase 설정 가이드

## 1. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
# Supabase Project URL (Project Settings > API > Project URL)
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Supabase Anon Key (Project Settings > API > Project API keys > anon public)
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 2. Supabase 테이블 생성

Supabase Dashboard > SQL Editor에서 다음 SQL을 실행하세요:

### 옵션 1: public 스키마에 생성 (기본)
```sql
-- Zone 테이블 생성
CREATE TABLE public.zone (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  memo TEXT
);

-- Material 테이블 생성  
CREATE TABLE public.material (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  zone_id INTEGER NOT NULL,
  FOREIGN KEY (zone_id) REFERENCES public.zone (id)
);

-- 인덱스 생성
CREATE INDEX idx_material_name ON public.material (name);
CREATE INDEX idx_material_zone_id ON public.material (zone_id);
CREATE INDEX idx_zone_name ON public.zone (name);
```

### 옵션 2: material 스키마에 생성 (이미 있다면)
```sql
-- 스키마 생성 (없다면)
CREATE SCHEMA IF NOT EXISTS material;

-- Zone 테이블 생성
CREATE TABLE material.zone (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  memo TEXT
);

-- Material 테이블 생성  
CREATE TABLE material.material (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  zone_id INTEGER NOT NULL,
  FOREIGN KEY (zone_id) REFERENCES material.zone (id)
);

-- 인덱스 생성
CREATE INDEX idx_material_name ON material.material (name);
CREATE INDEX idx_material_zone_id ON material.material (zone_id);
CREATE INDEX idx_zone_name ON material.zone (name);
```

## 3. Row Level Security (RLS) 설정 ⚠️ **중요!**

**연결 실패가 발생한다면 이 설정을 확인하세요:**

### 옵션 1: RLS 비활성화 (개발용, 간단함)
```sql
-- material 스키마의 테이블들
ALTER TABLE material.zone DISABLE ROW LEVEL SECURITY;
ALTER TABLE material.material DISABLE ROW LEVEL SECURITY;

-- 또는 public 스키마를 사용한다면
-- ALTER TABLE public.zone DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.material DISABLE ROW LEVEL SECURITY;
```

### 옵션 2: RLS 활성화 + 정책 설정 (권장)
```sql
-- material 스키마의 RLS 활성화
ALTER TABLE material.zone ENABLE ROW LEVEL SECURITY;
ALTER TABLE material.material ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 읽기/쓰기 가능한 정책
CREATE POLICY "Enable all access for zone" ON material.zone FOR ALL USING (true);
CREATE POLICY "Enable all access for material" ON material.material FOR ALL USING (true);
```

### 키 종류 설명:
- **Anon Key**: 클라이언트에서 사용, 공개되어도 안전 ✅
- **Service Role Key**: 서버에서만 사용, 모든 권한, 절대 노출 금지 ❌

## 4. 앱에서 사용하기

1. 설정 탭으로 이동
2. Supabase Project URL과 Anon Key 입력
3. "연결 테스트" 버튼으로 연결 확인
4. "다운로드" 버튼으로 Supabase 데이터를 SQLite로 가져오기
5. "업로드" 버튼으로 SQLite 데이터를 Supabase로 백업

## 동기화 방향

- **다운로드**: Supabase → SQLite (클라우드에서 로컬로)
- **업로드**: SQLite → Supabase (로컬에서 클라우드로)

## 주의사항

- 동기화 시 기존 데이터가 완전히 덮어쓰여집니다
- 중요한 데이터는 미리 백업하세요
- 네트워크 연결이 필요합니다
