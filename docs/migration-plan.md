# Week-04 → Next.js 마이그레이션 계획

## 개요

`week-04-문여원` 브랜치의 React(Vite) + localStorage 기반 Todo 앱을  
Next.js App Router + FastAPI(SQLite) 풀스택 구조로 마이그레이션한다.

---

## 디렉토리 구조

```
assignment-3/
├── frontend/                          # Next.js App Router
│   ├── app/
│   │   ├── api/todos/
│   │   │   └── route.ts               # API Route (FastAPI 프록시)
│   │   ├── todos/
│   │   │   ├── [todoId]/
│   │   │   │   └── page.tsx           # Todo 수정 페이지
│   │   │   ├── new/
│   │   │   │   └── page.tsx           # Todo 생성 페이지
│   │   │   ├── error.tsx
│   │   │   ├── loading.tsx
│   │   │   └── page.tsx               # Todo 목록 페이지
│   │   ├── actions.ts                 # Server Actions (CRUD 로직)
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                   # 루트 → /todos 리다이렉트
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── IconButton.tsx
│   │   │   └── Input.tsx
│   │   ├── TodoItem.tsx               # Client Component
│   │   ├── TodoList.tsx               # Client Component (드래그 포함)
│   │   ├── TodoEditForm.tsx           # Client Component
│   │   └── WeekView.tsx               # Client Component
│   ├── lib/
│   │   └── cn.ts
│   ├── utils/
│   │   └── dateUtils.ts
│   ├── types/
│   │   └── todo.ts
│   ├── .env.local
│   ├── next.config.ts
│   ├── postcss.config.mjs
│   ├── package.json
│   └── tsconfig.json
│
└── backend/                           # FastAPI
    ├── main.py
    ├── requirements.txt
    ├── todos.db                        # 자동 생성
    └── .env.local
```

---

## 마이그레이션 작업 목록

### 0. 프로젝트 초기 세팅
- [ ] `assignment-3/frontend` — `npx create-next-app@latest` (TypeScript, Tailwind CSS v4, App Router 선택)
- [ ] `assignment-3/backend` — FastAPI 디렉토리 및 `requirements.txt` 생성

### 1. 디자인/스타일 마이그레이션
- [ ] `globals.css`에 week-04의 `index.css` 테마 변수 그대로 이식
  - `--color-*`, `--text-*`, `--shadow-*`, `--radius-*` 등 CSS custom properties
  - `.todo-scroll`, `.drag-over-top/bottom`, `.is-dragging` 유틸리티 클래스
  - `@utility` 커스텀 유틸리티 (`max-w-app`, `size-checkbox` 등)

### 2. 공통 유틸 마이그레이션 (JS → TS)
- [ ] `lib/cn.ts` — `cn()` 함수
- [ ] `utils/dateUtils.ts` — `toDateString`, `formatDisplayDate`, `addDays`, `getMondayOfWeek`, `getWeekDates`, `formatWeekRange`
- [ ] `types/todo.ts` — `Todo`, `FilterType` 타입 정의 (TypeScript interface로 변환)

### 3. UI 컴포넌트 마이그레이션 (JSX → TSX)
- [ ] `components/ui/Button.tsx`
- [ ] `components/ui/IconButton.tsx`
- [ ] `components/ui/Input.tsx`

### 4. FastAPI 백엔드 구현

**DB 모델 및 스키마**
```
Todo 필드: id, text, completed, date(YYYY-MM-DD), order(정렬 순서)
```

**API 목록**

| Method | URL | 설명 |
|--------|-----|------|
| GET | `/todos?date=YYYY-MM-DD&filter=all\|active\|completed` | 날짜+필터 조건 목록 조회 |
| POST | `/todos` | 새 Todo 생성 |
| PUT | `/todos/{id}` | Todo 수정 (text, completed, date) |
| DELETE | `/todos/{id}` | Todo 삭제 |
| PUT | `/todos/{id}/reorder` | Todo 순서 변경 (드래그앤드롭) |

- [ ] SQLAlchemy 모델 + Pydantic 스키마 정의
- [ ] CORS 미들웨어 설정 (`localhost:3000` 허용)
- [ ] 위 5개 엔드포인트 구현
- [ ] `backend/.env.local` — `DATABASE_URL` 환경변수

### 5. Next.js API Route 구현
- [ ] `app/api/todos/route.ts` — GET, POST 처리 (FastAPI 프록시)
- [ ] `app/api/todos/[id]/route.ts` — PUT, DELETE 처리
- [ ] `app/api/todos/[id]/reorder/route.ts` — 순서 변경 처리

### 6. Server Actions 구현
- [ ] `app/actions.ts`
  - `getTodos(date, filter)` — 목록 조회 (Server Component용, FastAPI 직접 호출)
  - `getTodoById(id)` — 단건 조회 (수정 페이지용)

### 7. Next.js 페이지 구현

**`app/page.tsx`** (Server Component)
- `/todos`로 redirect

**`app/todos/page.tsx`** (Server Component)
- URL 파라미터: `?date=YYYY-MM-DD&filter=all|active|completed`
- `getTodos()` Server Action으로 초기 데이터 로드
- WeekView, 날짜 네비게이터, 필터 탭, 통계, TodoList, 입력창 렌더링
- WeekView/날짜 네비게이터 → 클라이언트에서 URL 파라미터 변경

**`app/todos/new/page.tsx`** (Client Component)
- Todo 생성 폼 (POST /api/todos → FastAPI)
- 저장 후 `/todos`로 이동

**`app/todos/[todoId]/page.tsx`** (Server Component + Client Component 혼합)
- Server: `getTodoById(id)`로 기존 데이터 로드
- Client: 수정 폼 렌더링 (PUT /api/todos/:id → FastAPI)
- 저장 후 `/todos`로 이동

**`app/todos/error.tsx`** (Client Component)
- 에러 화면 구현

**`app/todos/loading.tsx`** (Server Component)
- 스켈레톤 로딩 화면 구현

### 8. 주요 Client Component 구현

**`components/WeekView.tsx`** (`"use client"`)
- week-04와 동일한 UI
- 날짜 클릭 시 URL 파라미터(`?date=`) 변경 (`useRouter`)

**`components/TodoList.tsx`** (`"use client"`)
- 드래그앤드롭 순서 변경 → `PUT /api/todos/:id/reorder` 호출
- week-04의 `useDragDrop` 훅 로직 그대로 이식

**`components/TodoItem.tsx`** (`"use client"`)
- 체크박스 토글 → `PUT /api/todos/:id`
- 수정 버튼 → 인라인 편집 or `/todos/:id` 페이지 이동
- 삭제 버튼 → `DELETE /api/todos/:id`

**`components/TodoEditForm.tsx`** (`"use client"`)
- 인라인 수정 폼 (week-04와 동일)

### 9. 환경변수 설정
- [ ] `frontend/.env.local`
  ```
  NEXT_PUBLIC_API_URL=http://localhost:3000/api
  BACKEND_URL=http://localhost:8000
  ```
- [ ] `backend/.env.local`
  ```
  DATABASE_URL=sqlite:///./todos.db
  ```
- [ ] `.gitignore`에 `.env.local` 포함 확인

---

## Week-04 대비 주요 변경점

| 항목 | Week-04 (React/Vite) | Week-05 (Next.js) |
|------|---------------------|-------------------|
| 데이터 저장 | localStorage | FastAPI + SQLite |
| 상태 관리 | `useState` + `useEffect` | Server Actions + API Route |
| 렌더링 | 전부 Client Component | Server/Client 혼합 |
| 날짜 네비게이션 | `useState` | URL 파라미터 (`useSearchParams`) |
| 필터 | `useState` | URL 파라미터 (`?filter=`) |
| 드래그앤드롭 | 클라이언트 배열 재정렬 | `order` 필드로 DB 순서 관리 |

---

## 구현 순서 (권장)

1. 백엔드 (FastAPI) 먼저 완성 + `/docs`에서 API 검증
2. Next.js 프로젝트 세팅 + 스타일 이식
3. 공통 유틸 + UI 컴포넌트 마이그레이션
4. Server Actions + API Route 구현
5. 페이지 구현 (목록 → 생성 → 수정 순)
6. Client Component 구현 (WeekView, TodoList, TodoItem)
7. 환경변수 정리 + 최종 검증
