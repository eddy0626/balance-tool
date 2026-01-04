# Balance Tool Backend - Codex 작업지시서

> **프로젝트:** 스킬 밸런스 도구 v2.0
> **프론트엔드:** React + TypeScript + Zustand (완료)
> **백엔드 포트:** 3001
> **Generated:** 2026-01-04

---

## 1. 개요

게임 스킬 밸런스 도구의 백엔드 API를 구현합니다.
프론트엔드는 이미 완성되어 `http://localhost:5180`에서 실행 중입니다.

### 핵심 기능
1. **스킬 데이터 CRUD** - 스킬 추가/수정/삭제 (기획자용)
2. **빌드 저장/불러오기** - 사용자별 빌드 프리셋 관리
3. **밸런스 버전 관리** - 스킬 변경 이력 추적
4. **시뮬레이션 결과 저장** - 테스트 결과 기록

---

## 2. 기술 스택

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** SQLite (Prisma ORM)
- **Port:** 3001

---

## 3. API 엔드포인트

### Skills API (`/api/skills`)

| Method | Path | Description | Priority |
|--------|------|-------------|----------|
| GET | `/api/skills` | 모든 스킬 조회 | HIGH |
| GET | `/api/skills/:id` | 특정 스킬 조회 | HIGH |
| POST | `/api/skills` | 스킬 추가 | MEDIUM |
| PUT | `/api/skills/:id` | 스킬 수정 | MEDIUM |
| DELETE | `/api/skills/:id` | 스킬 삭제 | LOW |
| GET | `/api/skills/category/:category` | 카테고리별 스킬 조회 | HIGH |

### Builds API (`/api/builds`)

| Method | Path | Description | Priority |
|--------|------|-------------|----------|
| GET | `/api/builds` | 모든 빌드 조회 | HIGH |
| GET | `/api/builds/:id` | 특정 빌드 조회 | HIGH |
| POST | `/api/builds` | 빌드 저장 | HIGH |
| PUT | `/api/builds/:id` | 빌드 수정 | MEDIUM |
| DELETE | `/api/builds/:id` | 빌드 삭제 | MEDIUM |

### Version History API (`/api/versions`)

| Method | Path | Description | Priority |
|--------|------|-------------|----------|
| GET | `/api/versions` | 버전 히스토리 조회 | MEDIUM |
| GET | `/api/versions/:version` | 특정 버전 스킬 데이터 | MEDIUM |
| POST | `/api/versions` | 새 버전 생성 (스냅샷) | LOW |

### Simulation API (`/api/simulations`)

| Method | Path | Description | Priority |
|--------|------|-------------|----------|
| POST | `/api/simulations` | 시뮬레이션 결과 저장 | LOW |
| GET | `/api/simulations` | 시뮬레이션 히스토리 | LOW |

---

## 4. 데이터베이스 스키마

### Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Skill {
  id          String   @id @default(uuid())
  skillId     String   @unique // a1, b2, c3 등 원래 ID
  name        String
  type        String   // passive | active
  category    String   // A | B | C | D | E
  desc        String
  coefficient Int
  cooldown    Int?
  special     String?
  chainDamage String?  // JSON string
  maxStacks   Int?
  hpPercent   Int?
  armorBreak  Int?
  atkBonus    Int?
  vampBonus   Int?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  versions    SkillVersion[]
}

model Build {
  id             String   @id @default(uuid())
  name           String
  statsJson      String   // CharacterStats JSON
  selectedSkills String   // skill IDs JSON array
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}

model SkillVersion {
  id        String   @id @default(uuid())
  version   String   // v1.0, v1.1 등
  skillId   String
  dataJson  String   // 해당 버전의 스킬 데이터 스냅샷
  changelog String?
  createdAt DateTime @default(now())

  skill     Skill    @relation(fields: [skillId], references: [id])
}

model Simulation {
  id          String   @id @default(uuid())
  buildId     String?
  statsJson   String
  enemyJson   String
  skillIds    String   // JSON array
  resultJson  String   // DPS 결과 등
  createdAt   DateTime @default(now())
}
```

---

## 5. 타입 정의

`shared/types/index.ts`에 이미 정의되어 있음:

```typescript
// 주요 타입
- Skill
- SkillCategory ('A' | 'B' | 'C' | 'D' | 'E')
- SkillType ('passive' | 'active')
- CharacterStats
- EnemyStats
- Build
- DPSResult
```

---

## 6. 초기 데이터

`apps/frontend/src/data/skills.ts`에 있는 스킬 데이터를 DB 시드로 사용:

- A 카테고리: 5개 스킬 (대쉬/회피)
- B 카테고리: 4개 스킬 (점프/공중)
- C 카테고리: 5개 스킬 (군중제어)
- D 카테고리: 3개 스킬 (표식/폭발)
- E 카테고리: 4개 스킬 (방어/카운터)

**총 21개 스킬**을 초기 시드로 등록

---

## 7. 에러 응답 형식

```json
{
  "code": "ERROR_CODE",
  "message": "Human readable message",
  "details": {}
}
```

### 에러 코드
- `BAD_REQUEST` (400)
- `NOT_FOUND` (404)
- `CONFLICT` (409)
- `INTERNAL_ERROR` (500)

---

## 8. 프로젝트 구조

```
apps/backend/
├── package.json
├── tsconfig.json
├── .env
├── prisma/
│   └── schema.prisma
└── src/
    ├── index.ts
    ├── app.ts
    ├── routes/
    │   ├── skills.ts
    │   ├── builds.ts
    │   ├── versions.ts
    │   └── simulations.ts
    ├── controllers/
    ├── services/
    └── utils/
        ├── db.ts
        └── errors.ts
```

---

## 9. 환경 변수

```env
PORT=3001
NODE_ENV=development
DATABASE_URL="file:./dev.db"
```

---

## 10. 구현 순서 (우선순위)

1. **HIGH** - 프로젝트 셋업 + Skills CRUD
2. **HIGH** - Builds CRUD
3. **MEDIUM** - Version History
4. **LOW** - Simulation 저장

---

## 11. 테스트 시나리오

### Skills
- [ ] GET /api/skills → 21개 스킬 반환
- [ ] GET /api/skills/category/A → 5개 스킬 반환
- [ ] POST /api/skills → 새 스킬 생성
- [ ] PUT /api/skills/:id → coefficient 변경 확인

### Builds
- [ ] POST /api/builds → 빌드 저장
- [ ] GET /api/builds → 저장된 빌드 목록
- [ ] DELETE /api/builds/:id → 빌드 삭제

---

## 12. CORS 설정

프론트엔드 `http://localhost:5180`에서 접근 허용

```typescript
app.use(cors({
  origin: ['http://localhost:5180', 'http://localhost:5173'],
  credentials: true
}));
```

---

## 13. 시작 명령어

```bash
cd apps/backend
npm init -y
npm install express cors prisma @prisma/client
npm install -D typescript @types/node @types/express @types/cors ts-node-dev
npx prisma init --datasource-provider sqlite
npx prisma db push
npm run dev
```

---

## 질문

1. 인증/사용자 관리가 필요한가요? (현재 스펙에는 없음)
2. 스킬 데이터 동기화 방식? (프론트 하드코딩 vs API fetch)

---

**다음 단계:** Skills CRUD API 구현 후 프론트엔드 연동
