# React 아키텍처 리팩토링 플랜

> 목표: 기존 기능을 유지하면서 장기적으로 유지보수하기 쉽고 확장 가능한 React 프로젝트 구조로 개선
>
> 범위 제외: TailwindCSS 스타일링, TypeScript 마이그레이션, 기능 변경

---

## 현재 프로젝트 개요

| 항목 | 내용 |
|------|------|
| 총 소스 파일 | 12개 |
| 총 라인 수 | 약 613줄 |
| TypeScript | 미사용 (전체 .jsx/.js) |
| 상태 관리 | React hooks 단독 |
| API 계층 | 없음 (localStorage만 사용) |
| 테스트 | 없음 |

---

## 현재 아키텍처의 문제점

### 문제 1 — App.jsx가 God 컴포넌트 (214줄)

하나의 파일이 다음 책임을 모두 가짐:
- 전체 todo 상태 (todos, nextId, filter)
- 날짜/주간 상태 (selectedDate, weekStartDate)
- UI 상태 (inputText, showError, isComposing)
- CRUD 로직 5개 (add, toggle, delete, edit, reorder)
- 날짜 네비게이션 로직
- localStorage 읽기/쓰기 직접 호출 (useEffect 2개)
- 필터링/정렬 계산
- JSX 렌더링 (7개 섹션)

### 문제 2 — TodoItem.jsx의 과도한 책임 (153줄)

- 뷰 렌더링 (완료/미완료 상태)
- 인라인 편집 상태 (isEditing, editText, editDate)
- 드래그 앤 드롭 로직 전체 (drag 이벤트 핸들러 5개 + ref)
- IME 조합 상태 관리

### 문제 3 — storage 추상화 미완성

`storage.js`에 `loadFromStorage`만 있고 저장 함수가 없어,
App.jsx가 직접 `localStorage.setItem`을 호출하는 불완전한 추상화.

```js
// 현재: App.jsx에서 직접 호출
useEffect(() => {
  localStorage.setItem('todos', JSON.stringify({ todos, nextId }))
}, [todos, nextId])
```

### 문제 4 — custom hook이 하나도 없음

재사용 가능한 로직(todo CRUD, 날짜 네비게이션, 필터링)이 전부 컴포넌트 내부에 있어
테스트 불가, 재사용 불가.

### 문제 5 — 필터링/정렬 계산이 JSX 안에 인라인

렌더링 로직과 데이터 변환 로직이 혼재되어 있음.

### 문제 6 — 타입 정의 없음

todo 객체 구조(`id, text, completed, date`)가 여러 파일에 암묵적으로 퍼져 있어
구조 변경 시 런타임 오류 위험.

### 문제 7 — IME 처리 로직 중복

`isComposing` 상태와 IME 이벤트 핸들러가 App.jsx와 TodoItem.jsx에 각각 별도 구현.

---

## 추천 프로젝트 구조

```
src/
├── features/
│   ├── todos/
│   │   ├── components/
│   │   │   ├── TodoItem.jsx        # 뷰 전담 (편집/드래그 분리)
│   │   │   ├── TodoEditForm.jsx    # 인라인 편집 폼 (신규 분리)
│   │   │   └── TodoList.jsx        # 리스트 + 필터링/정렬 (App에서 분리)
│   │   ├── hooks/
│   │   │   ├── useTodos.js         # CRUD + persistence
│   │   │   └── useDragDrop.js      # 드래그 앤 드롭 로직
│   │   └── types.js                # Todo 타입 JSDoc 정의
│   └── calendar/
│       ├── components/
│       │   └── WeekView.jsx        # 현재와 동일 (이동만)
│       └── hooks/
│           └── useDateNavigation.js # 날짜/주간 네비게이션 로직
├── components/
│   └── ui/
│       ├── Button.jsx              # 현재와 동일
│       ├── IconButton.jsx          # 현재와 동일
│       └── Input.jsx               # 현재와 동일
├── utils/
│   ├── dateUtils.js                # 현재와 동일
│   └── storage.js                  # saveToStorage 추가
├── lib/
│   └── cn.js                       # 현재와 동일
├── App.jsx                          # 조립만 담당 (~70줄로 축소)
├── main.jsx
└── index.css
```

---

## 폴더 구조 기준

| 폴더 | 기준 |
|------|------|
| `features/todos/` | todo 기능에만 쓰이는 컴포넌트, hook, 타입 |
| `features/calendar/` | 날짜/주간 뷰에만 쓰이는 컴포넌트, hook |
| `components/ui/` | 기능 무관한 범용 UI 요소 (Button, Input 등) |
| `utils/` | React 의존성 없는 순수 함수 |
| `lib/` | 외부 라이브러리 래퍼 |

이동 없는 것: `App.jsx`(루트 유지), `utils/dateUtils.js`, `lib/cn.js`, `components/ui/*`

---

## 컴포넌트 분리 기준

| 분리 기준 | 예시 |
|-----------|------|
| 독립적인 상태를 가짐 | TodoItem의 편집 상태 → 유지 |
| 재사용 가능성이 명확 | Button, Input → 유지 |
| 렌더링 책임이 구분됨 | TodoEditForm (편집 폼 분리) |
| 리스트 렌더링 + 필터링 혼재 | TodoList (App에서 분리) |

단순히 줄이 많다는 이유만으로는 분리하지 않음.

---

## hooks 분리 기준

### useTodos — 분리 가치 높음

```js
// 상태: todos, nextId, filter
// 동작: addTodo, toggleComplete, deleteTodo, editTodo, reorderTodo
// 부수효과: localStorage 자동 저장
```

UI와 완전히 분리 가능, 테스트 용이, App.jsx 대폭 축소.

### useDateNavigation — 분리 가치 중간

```js
// 상태: selectedDate, weekStartDate
// 동작: navigateDate, navigateWeek, goToToday
// 부수효과: weekStartDate localStorage 저장
```

### useDragDrop — 분리 가치 있음

TodoItem.jsx의 drag 이벤트 5개 + liRef 로직 → hook으로 분리하면
TodoItem이 뷰 렌더링에 집중 가능.

### 분리하지 않을 것

`isComposing` 상태 — 각 컴포넌트 지역 상태로 충분, 공통화 불필요.

---

## storage / util 분리 기준

현재 프로젝트는 외부 API 없음. service 계층은 불필요.
storage 레이어만 정리:

```js
// storage.js — 추가할 함수
export function saveToStorage(todos, nextId) {
  localStorage.setItem('todos', JSON.stringify({ todos, nextId }))
}
export function saveWeekStart(weekStartDate) {
  localStorage.setItem('weekStartDate', weekStartDate)
}
```

util 기준: React import 없는 순수 함수만. `dateUtils.js`는 이미 올바름.

---

## types 관리 기준

TypeScript 전환 없이 JSDoc 타입 주석으로 관리:

```js
// features/todos/types.js

/**
 * @typedef {Object} Todo
 * @property {number} id
 * @property {string} text
 * @property {boolean} completed
 * @property {string} date - YYYY-MM-DD
 */

/**
 * @typedef {'all' | 'active' | 'completed'} FilterType
 */
```

feature 전용이면 feature 폴더 안의 `types.js`에.
여러 feature에서 공유되면 `src/types.js`로.

---

## 상태 관리 개선 방향

현재 규모에서 Context API나 Zustand 도입 불필요.
React hooks + prop 전달로 충분.

| 상태 | 현재 위치 | 제안 |
|------|-----------|------|
| `todos`, `nextId` | App.jsx | `useTodos` hook으로 |
| `filter` | App.jsx | `useTodos` hook으로 (todo 관련) |
| `selectedDate`, `weekStartDate` | App.jsx | `useDateNavigation` hook으로 |
| `inputText`, `showError` | App.jsx | 유지 (UI 지역 상태) |
| `isEditing`, `editText`, `editDate` | TodoItem | 유지 (컴포넌트 지역 상태) |
| `isComposing` | App, TodoItem | 각 컴포넌트 유지 |

props drilling: 현재 depth가 App → TodoList → TodoItem 수준으로 심하지 않아 Context 불필요.

---

## Before / After 예시

### Before — storage 직접 접근

```jsx
// App.jsx
useEffect(() => {
  localStorage.setItem('todos', JSON.stringify({ todos, nextId }))
}, [todos, nextId])

useEffect(() => {
  localStorage.setItem('weekStartDate', weekStartDate)
}, [weekStartDate])
```

### After — storage 함수 사용

```js
// hooks/useTodos.js
useEffect(() => {
  saveToStorage(todos, nextId)
}, [todos, nextId])
```

---

### Before — 드래그 로직 인라인

```jsx
// TodoItem.jsx — 핸들러 5개가 컴포넌트 안에 산재
const handleDragStart = (e) => { ... }
const handleDragOver = (e) => { ... }
const handleDragEnter = (e) => { ... }
const handleDragLeave = (e) => { ... }
const handleDrop = (e) => { ... }
```

### After — useDragDrop hook 분리

```js
// hooks/useDragDrop.js
export function useDragDrop({ id, completed, onReorder }) {
  const liRef = useRef(null)
  // 드래그 로직 전체
  return { liRef, dragHandlers: { onDragStart, onDragOver, onDragEnter, onDragLeave, onDrop } }
}

// TodoItem.jsx
function TodoItem({ todo, onToggle, onDelete, onEdit, onReorder }) {
  const { liRef, dragHandlers } = useDragDrop({ ... })
  // JSX만
}
```

---

### After — App.jsx 최종 모습 (예상 ~70줄)

```jsx
function App() {
  const { todos, filter, setFilter, addTodo, toggleComplete, deleteTodo, editTodo, reorderTodo } = useTodos()
  const { selectedDate, weekStartDate, navigateDate, navigateWeek, goToToday } = useDateNavigation()
  const [inputText, setInputText] = useState('')
  const [showError, setShowError] = useState(false)
  const [isComposing, setIsComposing] = useState(false)

  function handleAdd() { ... }

  return (
    <div>
      <WeekView ... />
      <DateNavigator ... />
      <FilterTabs ... />
      <TodoList ... />
      <TodoInput ... />
    </div>
  )
}
```

---

## 위험한 변경 사항

| 변경 | 위험도 | 주의사항 |
|------|--------|---------|
| `reorderTodo` 로직 이동 | 중간 | 완료/미완료 경계 로직 정밀 확인 필요 |
| 드래그 로직 hook 분리 | 중간 | liRef, dragOver 상태 타이밍 주의 |
| `filter` 상태 이동 | 낮음 | prop 전달 경로 확인 |
| 폴더 구조 변경 | 낮음 | import 경로 전체 업데이트 필요 |
| TypeScript 마이그레이션 | 높음 | 이번 범위에서 제외 |

---

## 리팩토링 우선순위 및 단계별 계획

### 1단계 — storage 완성

**범위:** `storage.js`에 save 함수 추가 + App.jsx의 localStorage 직접 호출 교체
**위험도:** 낮음 (기능 변화 없음)
**파일 변경:** `utils/storage.js`, `App.jsx`

- [x] `saveToStorage(todos, nextId)` 추가
- [x] `saveWeekStart(weekStartDate)` 추가
- [x] App.jsx의 `localStorage.setItem` 직접 호출 → storage 함수로 교체

---

### 2단계 — useTodos hook 추출

**범위:** App.jsx의 todo 관련 상태 + 로직 전체를 hook으로 이동
**위험도:** 낮음 (인터페이스 동일)
**파일 변경:** `features/todos/hooks/useTodos.js` (신규), `App.jsx`

- [x] `useTodos.js` 생성
- [x] 상태 이동: `todos`, `nextId`, `filter`
- [x] 함수 이동: `addTodo`, `toggleComplete`, `deleteTodo`, `editTodo`, `reorderTodo`
- [x] useEffect(storage 저장) 이동
- [x] App.jsx에서 `useTodos()` 호출로 대체

---

### 3단계 — TodoList 컴포넌트 분리

**범위:** App.jsx의 필터링/정렬/리스트 렌더링 → TodoList.jsx
**위험도:** 낮음
**파일 변경:** `features/todos/components/TodoList.jsx` (신규), `App.jsx`

- [x] `TodoList.jsx` 생성
- [x] 필터링 로직 이동
- [x] 정렬 로직 이동 (완료 항목 하단 정렬)
- [x] App.jsx에서 `<TodoList />` 사용

---

### 4단계 — useDateNavigation hook 추출

**범위:** App.jsx의 날짜/주간 상태 + 로직 → hook으로 이동
**위험도:** 낮음
**파일 변경:** `features/calendar/hooks/useDateNavigation.js` (신규), `App.jsx`

- [x] `useDateNavigation.js` 생성
- [x] 상태 이동: `selectedDate`, `weekStartDate`
- [x] 함수 이동: `navigateDate`, `navigateWeek`, `goToToday`
- [x] useEffect(weekStartDate 저장) 이동
- [x] App.jsx에서 `useDateNavigation()` 호출로 대체

---

### 5단계 — useDragDrop + TodoEditForm 분리

**범위:** TodoItem.jsx 책임 분산
**위험도:** 중간 (드래그 로직 타이밍 주의)
**파일 변경:** `features/todos/hooks/useDragDrop.js` (신규), `features/todos/components/TodoEditForm.jsx` (신규), `TodoItem.jsx`

- [x] `useDragDrop.js` 생성 (드래그 이벤트 핸들러 5개 + liRef)
- [x] `TodoEditForm.jsx` 생성 (editText, editDate, 저장/취소 버튼)
- [x] `TodoItem.jsx`에서 hook과 컴포넌트 사용으로 교체

---

### 6단계 — feature 폴더 구조로 이동

**범위:** 파일 위치 재정리 (기능 변화 없음)
**위험도:** 낮음 (import 경로만 변경)
**파일 변경:** 전체 import 경로

- [x] `features/todos/` 폴더 생성 및 파일 이동
- [x] `features/calendar/` 폴더 생성 및 파일 이동
- [x] 전체 import 경로 업데이트
- [x] 빌드 확인

---

### 7단계 — JSDoc 타입 정의 추가

**범위:** 타입 주석으로 안전성 강화
**위험도:** 없음
**파일 변경:** `features/todos/types.js` (신규)

- [x] `Todo` 타입 정의
- [x] `FilterType` 타입 정의
- [x] 주요 함수에 JSDoc 파라미터 주석 추가

---

## 완료 기준

- 기존 기능이 모두 동작함 (todo CRUD, 드래그, 날짜 네비게이션, 필터링, localStorage 저장)
- App.jsx가 70줄 이하로 축소됨
- 각 hook/컴포넌트가 단일 책임을 가짐
- 스타일(className) 변경 없음
