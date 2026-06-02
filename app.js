import { toDateString, formatDisplayDate, getMondayOfWeek, getWeekDates, formatWeekRange } from './utils/date.js';
import { saveTodos, loadTodos } from './utils/storage.js';

/* ===== 상태(State) ===== */

// Todo 데이터 배열. 각 항목: { id, text, completed, date }
let todos = [];

// 고유 ID 카운터
let nextId = 1;

// 한글 IME 조합 중 Enter 중복 실행 방지 플래그
let isComposing = false;

// 드래그 중인 Todo의 id
let draggedId = null;

// 현재 선택된 상태 필터. 'all' | 'active' | 'completed'
let currentFilter = 'all';

// 현재 선택된 날짜 ('YYYY-MM-DD')
let selectedDate = toDateString(new Date());

// 주간 뷰에 표시 중인 주의 월요일 날짜 ('YYYY-MM-DD'). 초기화 시 설정된다.
let weekBaseDate = '';

/* ===== DOM 참조 ===== */

const todoInput      = document.getElementById('todoInput');
const addButton      = document.getElementById('addButton');
const todoList       = document.getElementById('todoList');
const errorMessage   = document.getElementById('errorMessage');
const emptyMessage   = document.getElementById('emptyMessage');
const totalCount     = document.getElementById('totalCount');
const activeCount    = document.getElementById('activeCount');
const completedCount = document.getElementById('completedCount');
const filterTabs     = document.querySelectorAll('.filter-tab');
const prevDateBtn    = document.getElementById('prevDateBtn');
const nextDateBtn    = document.getElementById('nextDateBtn');
const dateNavDisplay = document.getElementById('dateDisplay');
const dateText       = dateNavDisplay.querySelector('.date-nav__date');
const todayBadge     = dateNavDisplay.querySelector('.date-nav__today-badge');
const prevWeekBtn    = document.getElementById('prevWeekBtn');
const nextWeekBtn    = document.getElementById('nextWeekBtn');
const weekRangeLabel = document.getElementById('weekRangeLabel');
const weekDaysEl     = document.getElementById('weekDays');

/* ===== 날짜 네비게이션 (일 단위) ===== */

/**
 * selectedDate를 delta일 이동한다. 주 경계를 넘으면 weekBaseDate도 동기화한다.
 */
function navigateDate(delta) {
  const [y, m, d] = selectedDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + delta);
  selectedDate = toDateString(date);
  weekBaseDate = getMondayOfWeek(selectedDate); // 선택 날짜가 다른 주로 이동하면 주간 뷰도 동기화
  updateDateNav();
  render();
}

/**
 * 날짜 네비게이터 UI(날짜 텍스트, '오늘' 배지)를 현재 selectedDate로 갱신한다.
 */
function updateDateNav() {
  const todayStr = toDateString(new Date());
  dateText.textContent = formatDisplayDate(selectedDate);
  todayBadge.style.visibility = selectedDate === todayStr ? 'visible' : 'hidden';
}

/* ===== 주간 뷰 ===== */

/**
 * 주간 뷰를 delta주만큼 이동하고, 이동한 주의 월요일을 selectedDate로 자동 선택한다.
 */
function navigateWeek(delta) {
  const [y, m, d] = weekBaseDate.split('-').map(Number);
  const monday = new Date(y, m - 1, d);
  monday.setDate(monday.getDate() + 7 * delta);
  weekBaseDate = toDateString(monday);
  selectedDate = weekBaseDate; // 새 주의 월요일을 기본 선택
  updateDateNav();
  render();
}

/**
 * 주간 뷰에서 날짜 셀을 클릭했을 때 selectedDate를 변경한다.
 */
function selectDateFromWeekView(dateStr) {
  selectedDate = dateStr;
  updateDateNav();
  render(); // render 내부에서 renderWeekView()가 호출돼 선택 하이라이트도 갱신된다
}

/**
 * 주간 뷰(7일 셀)를 현재 weekBaseDate 기준으로 렌더링한다.
 * render() 끝에서 호출되므로 Todo 변경 시 날짜별 개수가 항상 최신으로 유지된다.
 */
function renderWeekView() {
  const todayStr = toDateString(new Date());
  const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];

  weekRangeLabel.textContent = formatWeekRange(weekBaseDate);
  weekDaysEl.innerHTML = '';

  getWeekDates(weekBaseDate).forEach((dateStr, i) => {
    const dayNum = Number(dateStr.split('-')[2]);
    const count  = todos.filter(t => t.date === dateStr && !t.completed).length;

    const btn = document.createElement('button');
    btn.className = 'week-day';
    if (dateStr === todayStr)     btn.classList.add('week-day--today');
    if (dateStr === selectedDate) btn.classList.add('week-day--selected');

    // 요일 이름
    const nameEl = document.createElement('span');
    nameEl.className = 'week-day__name';
    nameEl.textContent = DAY_NAMES[i];

    // 날짜 숫자 (원형 배경으로 상태 표현)
    const numEl = document.createElement('span');
    numEl.className = 'week-day__num';
    numEl.textContent = dayNum;

    // Todo 개수 배지 (0개면 자리만 잡고 숨김)
    const countEl = document.createElement('span');
    countEl.className = 'week-day__count';
    if (count > 0) {
      countEl.textContent = count;
      countEl.classList.add('has-count');
    }

    btn.append(nameEl, numEl, countEl);
    btn.addEventListener('click', () => selectDateFromWeekView(dateStr));
    weekDaysEl.appendChild(btn);
  });
}

/* ===== 순서 변경 ===== */

/**
 * fromId 항목을 toId 항목의 앞(insertBefore=true) 또는 뒤에 삽입해 순서를 바꾼다.
 */
function reorderTodo(fromId, toId, insertBefore) {
  const fromIndex = todos.findIndex(t => t.id === fromId);
  const [dragged] = todos.splice(fromIndex, 1);
  const toIndex = todos.findIndex(t => t.id === toId);
  todos.splice(insertBefore ? toIndex : toIndex + 1, 0, dragged);
  saveTodos(todos, nextId);
  render();
}

/* ===== 핵심 CRUD 함수 ===== */

/**
 * 새 Todo를 추가한다. 현재 선택된 날짜(selectedDate)를 함께 저장한다.
 */
function addTodo() {
  const text = todoInput.value.trim();

  if (!text) {
    showError();
    return;
  }

  const newTodo = { id: nextId++, text, completed: false, date: selectedDate };
  todos.push(newTodo);
  saveTodos(todos, nextId);

  todoInput.value = '';
  hideError();
  render();
}

/**
 * 특정 Todo의 완료 상태를 토글한다.
 */
function toggleComplete(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos(todos, nextId);
    render();
  }
}

/**
 * 특정 Todo를 삭제한다.
 */
function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos(todos, nextId);
  render();
}

/**
 * 특정 Todo의 텍스트와 날짜를 수정한다.
 * 날짜가 다른 날로 바뀌면 현재 뷰에서 사라진다.
 */
function editTodo(id, newText, newDate) {
  const trimmed = newText.trim();
  const todo = todos.find(t => t.id === id);
  if (todo) {
    if (trimmed) todo.text = trimmed;
    if (newDate) todo.date = newDate;
    saveTodos(todos, nextId);
    render();
  }
}

/* ===== 렌더링 ===== */

/**
 * 선택된 날짜 + 상태 필터를 적용한 목록을 그린다.
 * 끝에서 renderWeekView()를 호출해 개수 배지와 선택 하이라이트를 동기화한다.
 */
function render() {
  todoList.querySelectorAll('.todo-item').forEach(el => el.remove());

  const visibleTodos = getFilteredTodos();

  emptyMessage.classList.toggle('hidden', visibleTodos.length > 0);

  visibleTodos.forEach(todo => {
    todoList.appendChild(createTodoElement(todo));
  });

  updateStats();
  renderWeekView(); // Todo가 변경될 때마다 날짜별 개수 자동 동기화
}

/**
 * 1단계: 날짜 필터 → 2단계: 상태 필터
 */
function getFilteredTodos() {
  const byDate = todos.filter(t => t.date === selectedDate);
  if (currentFilter === 'active')    return byDate.filter(t => !t.completed);
  if (currentFilter === 'completed') return byDate.filter(t => t.completed);
  // 전체: 진행 중 → 완료 순으로 정렬
  return [...byDate].sort((a, b) => a.completed - b.completed);
}

/**
 * 단일 Todo 데이터로부터 <li> 요소를 생성하여 반환한다.
 */
function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = `todo-item${todo.completed ? ' todo-item--completed' : ''}`;
  li.dataset.id = todo.id;

  // 드래그 핸들 — mousedown 시에만 li.draggable을 활성화해 버튼 오동작 방지
  const dragHandle = document.createElement('div');
  dragHandle.className = 'todo-drag-handle';
  dragHandle.textContent = '⠿';
  dragHandle.title = '드래그해서 순서 변경';
  dragHandle.addEventListener('mousedown', () => { li.draggable = true; });
  dragHandle.addEventListener('mouseup',   () => { li.draggable = false; });

  li.addEventListener('dragstart', (e) => {
    draggedId = todo.id;
    e.dataTransfer.effectAllowed = 'move';
    // requestAnimationFrame: 드래그 고스트 이미지 생성 후 스타일 적용
    requestAnimationFrame(() => li.classList.add('todo-item--dragging'));
  });

  li.addEventListener('dragend', () => {
    li.draggable = false;
    draggedId = null;
    li.classList.remove('todo-item--dragging');
    document.querySelectorAll('.todo-item--drag-over-top, .todo-item--drag-over-bottom')
      .forEach(el => el.classList.remove('todo-item--drag-over-top', 'todo-item--drag-over-bottom'));
  });

  li.addEventListener('dragover', (e) => {
    if (draggedId === todo.id) return;
    // 다른 그룹(진행 중 ↔ 완료) 간 드래그는 허용하지 않음
    const dragged = todos.find(t => t.id === draggedId);
    if (!dragged || dragged.completed !== todo.completed) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const midY = li.getBoundingClientRect().top + li.offsetHeight / 2;
    li.classList.toggle('todo-item--drag-over-top',    e.clientY < midY);
    li.classList.toggle('todo-item--drag-over-bottom', e.clientY >= midY);
  });

  li.addEventListener('dragleave', (e) => {
    if (!li.contains(e.relatedTarget)) {
      li.classList.remove('todo-item--drag-over-top', 'todo-item--drag-over-bottom');
    }
  });

  li.addEventListener('drop', (e) => {
    e.preventDefault();
    if (draggedId === null || draggedId === todo.id) return;
    const dragged = todos.find(t => t.id === draggedId);
    if (!dragged || dragged.completed !== todo.completed) return;
    const insertBefore = e.clientY < li.getBoundingClientRect().top + li.offsetHeight / 2;
    reorderTodo(draggedId, todo.id, insertBefore);
  });

  // 완료 체크박스
  const checkbox = document.createElement('button');
  checkbox.className = `todo-checkbox${todo.completed ? ' checked' : ''}`;
  checkbox.title = todo.completed ? '완료 취소' : '완료 처리';
  checkbox.addEventListener('click', () => toggleComplete(todo.id));

  // 텍스트
  const textSpan = document.createElement('span');
  textSpan.className = 'todo-text';
  textSpan.textContent = todo.text;

  // 액션 버튼
  const actions = document.createElement('div');
  actions.className = 'todo-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn btn--edit';
  editBtn.textContent = '수정';
  editBtn.addEventListener('click', () => switchToEditMode(li, todo));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn--delete';
  deleteBtn.textContent = '삭제';
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  actions.append(editBtn, deleteBtn);
  li.append(dragHandle, checkbox, textSpan, actions);

  return li;
}

/**
 * Todo 항목을 인라인 수정 모드로 전환한다.
 * 텍스트 입력창 아래에 날짜 선택 입력창도 함께 표시한다.
 */
function switchToEditMode(li, todo) {
  const textSpan = li.querySelector('.todo-text');
  const actions   = li.querySelector('.todo-actions');

  li.classList.add('todo-item--editing');

  const editContent = document.createElement('div');
  editContent.className = 'todo-edit-content';

  const textInput = document.createElement('input');
  textInput.type = 'text';
  textInput.className = 'todo-edit-input';
  textInput.value = todo.text;
  textInput.maxLength = 100;

  const dateRow = document.createElement('div');
  dateRow.className = 'todo-edit-date-row';

  const dateLabel = document.createElement('span');
  dateLabel.textContent = '날짜';

  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.className = 'todo-edit-date';
  dateInput.value = todo.date;

  dateRow.append(dateLabel, dateInput);
  editContent.append(textInput, dateRow);

  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn btn--save';
  saveBtn.textContent = '저장';
  saveBtn.addEventListener('click', () => editTodo(todo.id, textInput.value, dateInput.value));

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn btn--cancel';
  cancelBtn.textContent = '취소';
  cancelBtn.addEventListener('click', () => render());

  // IME 조합 중 Enter 방지
  let isEditComposing = false;
  textInput.addEventListener('compositionstart', () => { isEditComposing = true; });
  textInput.addEventListener('compositionend',   () => { isEditComposing = false; });
  textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !isEditComposing) editTodo(todo.id, textInput.value, dateInput.value);
    if (e.key === 'Escape') render();
  });

  textSpan.replaceWith(editContent);
  actions.innerHTML = '';
  actions.append(saveBtn, cancelBtn);

  textInput.focus();
  textInput.setSelectionRange(textInput.value.length, textInput.value.length);
}

/* ===== 필터 ===== */

function setFilter(filter) {
  currentFilter = filter;
  filterTabs.forEach(tab => {
    tab.classList.toggle('filter-tab--active', tab.dataset.filter === filter);
  });
  render();
}

/* ===== 통계 업데이트 ===== */

function updateStats() {
  const byDate    = todos.filter(t => t.date === selectedDate);
  const total     = byDate.length;
  const active   = byDate.filter(t => !t.completed).length;
  const completed = byDate.filter(t => t.completed).length;
  totalCount.innerHTML     = `전체 <b>${total}</b>`;
  activeCount.innerHTML    = `진행 중 <b>${active}</b>`;
  completedCount.innerHTML = `완료 <b>${completed}</b>`;
}

/* ===== 오류 메시지 표시/숨김 ===== */

function showError() {
  errorMessage.classList.remove('hidden');
  todoInput.classList.add('input--error');
  todoInput.focus();
}

function hideError() {
  errorMessage.classList.add('hidden');
  todoInput.classList.remove('input--error');
}

/* ===== 이벤트 등록 ===== */

// 주간 뷰 이전 / 다음 주 버튼
prevWeekBtn.addEventListener('click', () => navigateWeek(-1));
nextWeekBtn.addEventListener('click', () => navigateWeek(1));

// 날짜 네비게이터 이전 / 다음 일 버튼
prevDateBtn.addEventListener('click', () => navigateDate(-1));
nextDateBtn.addEventListener('click', () => navigateDate(1));

// 날짜 텍스트 클릭 → 오늘로 이동 (주간 뷰도 동기화)
dateNavDisplay.addEventListener('click', () => {
  selectedDate = toDateString(new Date());
  weekBaseDate = getMondayOfWeek(selectedDate);
  updateDateNav();
  render();
});

// 상태 필터 탭
filterTabs.forEach(tab => {
  tab.addEventListener('click', () => setFilter(tab.dataset.filter));
});

// 추가 버튼
addButton.addEventListener('click', addTodo);

// IME 조합 추적
todoInput.addEventListener('compositionstart', () => { isComposing = true; });
todoInput.addEventListener('compositionend',   () => { isComposing = false; });

// Enter 키로 추가 (IME 조합 중 무시)
todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !isComposing) addTodo();
});

// 입력 중 오류 메시지 자동 해제
todoInput.addEventListener('input', () => {
  if (todoInput.value.trim()) hideError();
});

/* ===== 초기화 ===== */
const saved = loadTodos();                          // 로컬스토리지 복원
todos  = saved.todos;
nextId = saved.nextId;
weekBaseDate = getMondayOfWeek(selectedDate);       // 주간 뷰: 오늘이 속한 주의 월요일로 초기화
updateDateNav();
render();                                           // 목록 + 주간 뷰 동시 렌더링
