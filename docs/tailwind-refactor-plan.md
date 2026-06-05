# TailwindCSS 리팩토링 플랜

> 목표: 기존 UI를 유지하면서 장기적으로 유지보수하기 좋은 스타일 아키텍처로 개선

---

## 현재 문제점

### 1. IconButton 패턴 — App.jsx + WeekView.jsx에 4번 중복

날짜 네비게이션(App)과 주 네비게이션(WeekView)이 동일한 구조, 크기만 다름.

```jsx
// App.jsx:130, 144
"size-9 rounded-lg bg-primary-bg text-primary text-2xl leading-none cursor-pointer
 flex items-center justify-center transition-colors shrink-0 hover:bg-primary-hover"

// WeekView.jsx:8, 13
"size-7 rounded-lg bg-primary-bg text-primary text-nav leading-none cursor-pointer
 flex items-center justify-center transition-colors shrink-0 hover:bg-primary-hover"
```

### 2. Button variant 패턴 — btnBase 문자열 템플릿

현재 TodoItem.jsx에서 상수 문자열 + 템플릿 리터럴로 variant를 흉내내고 있음.

```js
const btnBase = 'h-btn-sm px-3 rounded-lg text-meta ...'
`${btnBase} bg-primary text-white hover:bg-primary-light`    // primary
`${btnBase} bg-primary-bg text-primary hover:bg-primary-hover` // ghost
`${btnBase} bg-gray text-muted hover:bg-gray-hover`          // neutral
```

### 3. Input 패턴 — 세 곳에서 핵심 스타일 반복

```
text-ink, outline-none, focus:border-primary, border-2
```

이 네 가지가 App.jsx 추가 input, TodoItem 편집 input, TodoItem 날짜 input에 공유됨.

### 4. className 조건부 처리 불안정

`.join(' ')` 방식은 빈 문자열이 섞여 이중 공백이 생길 수 있음. 8곳 이상 사용.

```js
// 현재
['a', condition ? 'b' : ''].join(' ')  // → "a  " 가능성
```

---

## 추천 아키텍처

```
디자인 토큰 (@theme) → primitive UI 컴포넌트 (components/ui) → feature 컴포넌트
```

| 레이어 | 역할 | 예시 |
|---|---|---|
| Design token | 색상·크기·그림자 상수 | `--color-primary`, `--text-body` |
| Primitive component | 재사용 가능한 무상태 UI | `Button`, `IconButton`, `Input` |
| Feature component | 도메인 로직 포함 | `TodoItem`, `WeekView` |

---

## 폴더 구조

```
src/
├── components/
│   ├── ui/                    ← primitive 컴포넌트 (신규)
│   │   ├── Button.jsx
│   │   ├── IconButton.jsx
│   │   └── Input.jsx
│   ├── TodoItem.jsx           ← feature 컴포넌트 (유지)
│   └── WeekView.jsx           ← feature 컴포넌트 (유지)
├── lib/
│   └── cn.js                  ← className 병합 유틸 (신규)
├── utils/
│   ├── dateUtils.js
│   └── storage.js
├── index.css
├── App.jsx
└── main.jsx
```

---

## 디자인 토큰 정리 방향

### 현행 유지 (완성도 높음)

```css
/* 의미 기반 색상 */
--color-primary, --color-primary-light, --color-primary-bg, --color-primary-hover
--color-danger, --color-danger-light
--color-ink, --color-muted, --color-line, --color-surface, --color-base
--color-today, --color-today-bg
--color-gray, --color-gray-hover

/* 효과 */
--shadow-card
--opacity-65, --scale-97
--radius-pill, --radius-day

/* 폰트 크기 (현재 이름 유지) */
--text-title, --text-nav, --text-icon, --text-body, --text-ui
--text-tab, --text-label, --text-meta, --text-badge, --text-day, --text-count
```

### @utility 클래스 (신규, 현행 유지)

```css
max-w-app, w-drag-handle, h-btn-sm, h-input-date
size-checkbox, size-day-circle, mt-edit, border-thin, transition-interactive
```

---

## 공통 UI 컴포넌트 분리 기준

### 추출 대상

| 컴포넌트 | 근거 |
|---|---|
| `Button` | 3개 variant(primary/ghost/neutral)가 4곳에 반복. cva 패턴 명확 |
| `IconButton` | App.jsx + WeekView.jsx에 동일 구조 4회 중복 |
| `Input` | 공통 base 스타일이 3곳 반복 |

### 추출하지 않는 것

| 요소 | 이유 |
|---|---|
| `Card` | 3회 사용이지만 children 레이아웃이 제각각, 추상화 이득 작음 |
| `Badge` | 1회 사용, 억지 추출 불필요 |
| `FilterTabs` | App의 filter state와 강결합, feature 전용 |
| `DayCell` | WeekView 내부 로직에 묶인 feature-specific |
| `Checkbox` | TodoItem의 드래그 상태와 묶여 있어 분리 시 prop 전달 복잡 |

---

## Primitive vs Feature 컴포넌트 구분 기준

```
Primitive: 이 컴포넌트가 todo, 날짜, 필터를 몰라도 동작하는가?
Feature:   이 컴포넌트가 도메인 데이터(todo, date)를 직접 받는가?
```

| 컴포넌트 | 분류 | 이유 |
|---|---|---|
| `Button` | Primitive | onClick, children, variant만 알면 됨 |
| `IconButton` | Primitive | 아이콘 + 크기 + 클릭만 알면 됨 |
| `Input` | Primitive | value, onChange, error 여부만 알면 됨 |
| `TodoItem` | Feature | todo 객체, 드래그 ref, 도메인 핸들러 직접 수신 |
| `WeekView` | Feature | todos, selectedDate, weekDates 등 도메인 데이터 수신 |

---

## `@apply` 사용 기준

### 써도 되는 곳

JS classList로 직접 조작하거나 CSS 선택자가 필요한 경우 (현재 적절히 사용 중)

```css
.drag-over-top    { border-top: 2px solid #672be0; }
.drag-over-bottom { border-bottom: 2px solid #672be0; }
.is-dragging      { opacity: 0.35; }
```

### 쓰지 않는 것이 나은 곳

버튼, 인풋 공통 스타일 → `@apply`로 CSS 클래스화하지 말고 **React 컴포넌트 추출** 우선.

---

## `cn()` / `cva` 사용 기준

- **`cn()`**: 반드시 필요. `.join(' ')` 패턴 8곳 이상 존재. 외부 패키지 없이 구현.
- **`cva`**: Button variant에 권장. `btnBase` 패턴이 정확히 cva가 해결하는 문제.
- **`tailwind-merge`**: 현재 불필요. className 충돌 구조가 없음.

---

## 위험한 변경 사항

| 변경 | 위험 요소 |
|---|---|
| 드래그 관련 CSS 클래스명 변경 | `classList.add/remove('drag-over-top', 'drag-over-bottom', 'is-dragging')` 직접 의존 |
| `@theme` 폰트 크기 토큰 이름 변경 | 세 파일 전체 수정 필요, 누락 시 스타일 깨짐 |
| WeekView DayCell 분리 | isSelected/isToday prop 전달 설계 필요 |

---

## 단계별 적용 계획

### Phase 1 — 인프라 준비 ✅

- [ ] `src/lib/cn.js` 추가
- [ ] App.jsx, TodoItem.jsx, WeekView.jsx의 `.join(' ')` → `cn()` 교체

### Phase 2 — Button 컴포넌트 추출 ✅

- [ ] `src/components/ui/Button.jsx` 생성 (variant: primary / ghost / neutral)
- [ ] `TodoItem.jsx`의 `btnBase` 패턴 → `<Button variant>` 교체
- [ ] `App.jsx`의 "추가" 버튼 → `<Button>` 교체

### Phase 3 — IconButton 컴포넌트 추출 ✅

- [ ] `src/components/ui/IconButton.jsx` 생성 (size: sm / md)
- [ ] App.jsx 날짜 네비 버튼 교체
- [ ] WeekView.jsx 주 네비 버튼 교체

### Phase 4 — Input 컴포넌트 추출 ✅

- [ ] `src/components/ui/Input.jsx` 생성 (error 상태 prop 포함)
- [ ] App.jsx 추가 input 교체
- [ ] TodoItem.jsx 편집 text input 교체

---

## Before / After 예시

### cn()

```js
// before
['a', condition ? 'b' : ''].join(' ')

// after
cn('a', condition && 'b')
```

### Button

```jsx
// before — TodoItem.jsx
const btnBase = 'h-btn-sm px-3 rounded-lg text-meta font-semibold cursor-pointer transition-interactive whitespace-nowrap active:scale-97'
<button className={`${btnBase} bg-primary text-white hover:bg-primary-light`}>저장</button>

// after
<Button variant="primary" onClick={handleSave}>저장</Button>
```

### IconButton

```jsx
// before — WeekView.jsx
<button className="size-7 rounded-lg bg-primary-bg text-primary text-nav leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-primary-hover" onClick={onPrevWeek}>&#8249;</button>

// after
<IconButton size="sm" onClick={onPrevWeek}>&#8249;</IconButton>
```

### Input

```jsx
// before — App.jsx
<input
  className={[
    'flex-1 h-12 px-4 border-2 rounded-xl text-body text-ink bg-surface outline-none transition-colors focus:border-primary',
    showError ? 'border-danger' : 'border-line',
  ].join(' ')}
/>

// after
<Input className="flex-1" error={showError} ... />
```
