import { useState, useEffect, useRef } from 'react'
import TodoItem from './components/TodoItem'
import WeekView from './components/WeekView'
import './App.css'

const FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
]

/* ===== 날짜 헬퍼 ===== */

function toDateString(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatDisplayDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']
  return `${y}년 ${m}월 ${d}일 (${DAY_NAMES[date.getDay()]})`
}

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + delta)
  return toDateString(date)
}

function getMondayOfWeek(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const day = date.getDay()
  const diff = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + diff)
  return toDateString(date)
}

function getWeekDates(mondayStr) {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayStr, i))
}

function formatWeekRange(mondayStr) {
  const sunday = addDays(mondayStr, 6)
  const [y1, m1, d1] = mondayStr.split('-').map(Number)
  const [y2, m2, d2] = sunday.split('-').map(Number)
  if (y1 === y2 && m1 === m2) return `${y1}년 ${m1}월 ${d1}일 – ${d2}일`
  if (y1 === y2) return `${y1}년 ${m1}월 ${d1}일 – ${m2}월 ${d2}일`
  return `${y1}년 ${m1}월 ${d1}일 – ${y2}년 ${m2}월 ${d2}일`
}

/* ===== 로컬스토리지 ===== */

function loadFromStorage() {
  try {
    const raw = localStorage.getItem('todos')
    if (!raw) return { todos: [], nextId: 1 }
    return JSON.parse(raw)
  } catch {
    return { todos: [], nextId: 1 }
  }
}

/* ===== App ===== */

function App() {
  const [todos, setTodos] = useState(() => loadFromStorage().todos)
  const [inputText, setInputText] = useState('')
  const [showError, setShowError] = useState(false)
  const [nextId, setNextId] = useState(() => loadFromStorage().nextId)
  const [isComposing, setIsComposing] = useState(false)
  const [filter, setFilter] = useState('all')
  const [selectedDate, setSelectedDate] = useState(toDateString(new Date()))
  const [weekStartDate, setWeekStartDate] = useState(() => {
    return localStorage.getItem('weekStartDate') ?? getMondayOfWeek(toDateString(new Date()))
  })

  const draggedIdRef = useRef(null)
  const draggedCompletedRef = useRef(null)

  const todayStr = toDateString(new Date())
  const isToday = selectedDate === todayStr

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify({ todos, nextId }))
  }, [todos, nextId])

  useEffect(() => {
    localStorage.setItem('weekStartDate', weekStartDate)
  }, [weekStartDate])

  function addTodo() {
    if (!inputText.trim()) {
      setShowError(true)
      return
    }
    setTodos(prev => [...prev, { id: nextId, text: inputText.trim(), completed: false, date: selectedDate }])
    setNextId(prev => prev + 1)
    setInputText('')
    setShowError(false)
  }

  function toggleComplete(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function editTodo(id, newText, newDate) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text: newText, date: newDate } : t))
  }

  function reorderTodo(fromId, toId, insertBefore) {
    setTodos(prev => {
      const arr = [...prev]
      const fromIndex = arr.findIndex(t => t.id === fromId)
      const [dragged] = arr.splice(fromIndex, 1)
      const toIndex = arr.findIndex(t => t.id === toId)
      arr.splice(insertBefore ? toIndex : toIndex + 1, 0, dragged)
      return arr
    })
  }

  function navigateDate(delta) {
    const newDate = addDays(selectedDate, delta)
    const newMonday = getMondayOfWeek(newDate)
    setSelectedDate(newDate)
    if (newMonday !== weekStartDate) setWeekStartDate(newMonday)
  }

  function navigateWeek(delta) {
    const newMonday = addDays(weekStartDate, delta * 7)
    setWeekStartDate(newMonday)
    setSelectedDate(newMonday)
  }

  function handleInputChange(e) {
    setInputText(e.target.value)
    if (e.target.value.trim()) setShowError(false)
  }

  function handleKeyDown(e) {
    if (isComposing) return
    if (e.key === 'Enter') addTodo()
  }

  const byDate = todos.filter(t => t.date === selectedDate)
  const stats = {
    total: byDate.length,
    active: byDate.filter(t => !t.completed).length,
    completed: byDate.filter(t => t.completed).length,
  }

  const filteredTodos = byDate
    .filter(t => {
      if (filter === 'active') return !t.completed
      if (filter === 'completed') return t.completed
      return true
    })
    .sort((a, b) => filter === 'all' ? a.completed - b.completed : 0)

  return (
    <div className="container">
      <header className="header">
        <h1 className="header__title">My Todo</h1>
      </header>

      <WeekView
        weekDates={getWeekDates(weekStartDate)}
        selectedDate={selectedDate}
        todayStr={todayStr}
        todos={todos}
        weekRangeLabel={formatWeekRange(weekStartDate)}
        onSelectDate={setSelectedDate}
        onPrevWeek={() => navigateWeek(-1)}
        onNextWeek={() => navigateWeek(1)}
      />

      <div className="date-nav">
        <button className="date-nav__btn" onClick={() => navigateDate(-1)}>&#8249;</button>
        <div className="date-nav__display" onClick={() => setSelectedDate(todayStr)} title="클릭하면 오늘로 이동">
          <span className="date-nav__date">{formatDisplayDate(selectedDate)}</span>
          {isToday && <span className="date-nav__today-badge">오늘</span>}
        </div>
        <button className="date-nav__btn" onClick={() => navigateDate(1)}>&#8250;</button>
      </div>

      <div className="filter-tabs">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            className={`filter-tab${filter === value ? ' filter-tab--active' : ''}`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="todo-stats">
        <span className="stats__item">전체 <b>{stats.total}</b></span>
        <span className="stats__item">진행 중 <b>{stats.active}</b></span>
        <span className="stats__item">완료 <b>{stats.completed}</b></span>
      </div>

      <ul className="todo-list">
        {filteredTodos.length === 0 && (
          <li className="empty-message">할 일을 추가해보세요!</li>
        )}
        {filteredTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleComplete}
            onDelete={deleteTodo}
            onEdit={editTodo}
            draggedIdRef={draggedIdRef}
            draggedCompletedRef={draggedCompletedRef}
            onReorder={reorderTodo}
          />
        ))}
      </ul>

      <section className="input-section">
        <div className="input-wrapper">
          <input
            type="text"
            className={`todo-input${showError ? ' input--error' : ''}`}
            placeholder="할 일을 입력하세요..."
            maxLength={100}
            value={inputText}
            onChange={handleInputChange}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
          />
          <button className="btn btn--primary" onClick={addTodo}>추가</button>
        </div>
        {showError && <p className="error-message">할 일을 입력해주세요.</p>}
      </section>
    </div>
  )
}

export default App
