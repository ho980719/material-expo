## 오프라인 퍼스트 재고(자재/창고) 앱 설계

### 목표
- **로컬 우선(SQLite/IndexedDB-OPFS)**: 온라인/오프라인 모두 동일한 로컬 DB 경로로 CRUD.
- **단일 소스 오브 트루스(Local)**: 화면과 비즈니스 로직은 항상 로컬 DB를 참조.
- **수동 백업/동기화 버튼**: 사용자가 원할 때 서버(PostgreSQL)로 업로드(백업) 트리거.
- **간단하고 견고한 스키마**: 자재(Materials), 창고(Warehouses), 재고 이동(StockMovements).

### 기술 스택
- Expo + React Native + Expo Router
- expo-sqlite/next (웹: OPFS/IndexedDB 백엔드)
- TypeScript
- 서버(백업용): PostgreSQL + 간단한 REST API (추후)

### 데이터 모델(초안: PostgreSQL 스키마 반영)
- `zone`
  - `id` INTEGER PRIMARY KEY
  - `name` TEXT NOT NULL UNIQUE (PostgreSQL: VARCHAR(191) UNIQUE)
  - `memo` TEXT
  - 인덱스: `zone_name_idx` on `(name)`
- `material`
  - `id` INTEGER PRIMARY KEY
  - `name` TEXT NOT NULL (PostgreSQL: VARCHAR(191))
  - `quantity` INTEGER DEFAULT 0
  - `zone_id` INTEGER NOT NULL REFERENCES zone(id)
  - 인덱스: `material_zone_id_idx` on `(zone_id)`, `material_name_idx` on `(name)`

설계 의도:
- 서버(PostgreSQL)의 현재 스키마(`zone`, `material`)를 로컬(SQLite)에도 동일 구조로 반영.
- 추후 증분 동기화를 고려해 클라이언트 로컬에는 변경 트래킹용 메타 테이블을 별도 운용 가능(`_changes`).

### 동기화/백업 전략
- **수동 업로드 버튼**: 로컬 변경분(upserts + 소프트 딜리트)을 서버로 전송.
  - 페이로드: 각 테이블의 `updated_at > lastBackupAt` 레코드 목록
  - 서버는 UPSERT 처리(`ON CONFLICT DO UPDATE`)
- **충돌 처리**: 단순 정책 우선
  - 최신 타임스탬프 우선(Last-Write-Wins)
  - 필요 시 서버 응답에서 충돌 목록 반환 → 로컬에 경고 표기
- **복원(옵션)**: 서버 → 로컬 전체 스냅샷 내려받기 버튼(최초 세팅/복구용)

### 앱 화면(초안)
- 탭 구조
  - 홈: 최근 활동, 요약
  - 자재: 목록/검색, 상세, 추가/수정
  - 창고: 목록/검색, 상세, 추가/수정
  - 이동: 이동 기록 추가/목록
  - 설정: DB 초기화, 백업/복원 버튼, 상태 표시(last backup)

### UX 원칙
- 네트워크 무관: 모든 폼/리스트는 로컬 DB에 즉시 적용
- 명시적 백업: 상단 또는 설정의 ‘서버로 백업’ 버튼
- 가시성: 마지막 백업 시각, 미업로드 건수 배지 표시
- 안전: 트랜잭션, 자동 저장, 되돌리기(이동 취소는 반대 로우 추가)

### 로컬 DB 운영 가이드
- 앱 시작 시 마이그레이션(DDL) 적용
- 성능: 테이블별 대량 변경 시 트랜잭션 묶음
- 인덱스: `zone(name)`, `material(zone_id)`, `material(name)`
- 정합성: FK는 `PRAGMA foreign_keys=ON` 사용

### 백업 프로토콜(초안)
- 엔드포인트: `POST /backup`
- 요청 바디 예시(스키마 동일 유지)
```json
{
  "clientId": "uuid",
  "since": "2025-01-01T00:00:00Z",
  "zone": [ {"id": 1, "name": "A-1-1", "memo": null} ],
  "material": [ {"id": 5, "name": "S6DA12.5B1", "quantity": 0, "zone_id": 5} ]
}
```
- 응답: 적용 결과, 서버 기준 `lastServerTime`, 충돌 항목(optional)

### 보안/신뢰성
- HTTPS 필수, 토큰 기반 인증(헤더 Bearer)
- 백업은 idempotent 설계(동일 데이터 재전송 안전)
- 서버 저장 시 감사 로그(옵션)

### 작업 순서(체크리스트)
1. SQLite Provider 구성 및 스키마 DDL 적용(`zone`, `material`)
2. CRUD UI 스캐폴딩(존(zone) 목록/상세/검색, 자재(material) 목록/상세/검색/추가/수정)
3. 로컬 리포지토리 계층 작성(DAO)
4. 백업 버튼과 업로드 파이프라인(증분 쿼리 → POST /backup)
5. 진행률/상태 UI(last backup, 미업로드 카운트)
6. 전체 복원 버튼(옵션)
7. E2E 데이터 흐름 점검 및 문서 업데이트

### 리스크 및 완화
- 대량 데이터 업로드 시간: 청크 전송, 재시도, 백그라운드 처리
- 정밀도 손실(numeric): 필요한 필드는 TEXT 보관
- 시간대: 모든 타임스탬프는 UTC ISO8601


