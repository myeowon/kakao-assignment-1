import { useState, useEffect, useRef } from 'react'
import TodoItem from './components/TodoItem'
import WeekView from './components/WeekView'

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
    <div className="w-full max-w-[560px] h-dvh flex flex-col px-4 pt-7">
      <header className="mb-4 shrink-0">
        <h1 className="text-[2rem] font-bold text-primary tracking-[-0.5px]">My Todo</h1>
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

      <div className="shrink-0 relative flex items-center justify-between mb-3 px-3 py-[10px] bg-surface rounded-xl shadow-card">
        <button
          className="size-9 rounded-lg bg-primary-bg text-primary text-2xl leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-[#e0d0fa]"
          onClick={() => navigateDate(-1)}
        >&#8249;</button>
        <div
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5 cursor-pointer px-2 py-1 rounded-lg transition-colors whitespace-nowrap hover:bg-primary-bg"
          onClick={() => setSelectedDate(todayStr)}
          title="클릭하면 오늘로 이동"
        >
          <span className="text-base font-semibold text-ink">{formatDisplayDate(selectedDate)}</span>
          {isToday && (
            <span className="text-[0.72rem] font-bold text-today bg-today-bg py-0.5 px-2 rounded-[20px]">오늘</span>
          )}
        </div>
        <button
          className="size-9 rounded-lg bg-primary-bg text-primary text-2xl leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-[#e0d0fa]"
          onClick={() => navigateDate(1)}
        >&#8250;</button>
      </div>

      <div className="shrink-0 flex gap-1.5 mb-[10px] bg-surface p-1 rounded-xl shadow-card">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            className={[
              'flex-1 h-9 rounded-lg text-[0.88rem] cursor-pointer transition-[background-color,color] whitespace-nowrap',
              filter === value
                ? 'bg-primary text-white font-bold hover:bg-primary-light'
                : 'font-medium text-muted bg-transparent hover:bg-primary-bg hover:text-primary',
            ].join(' ')}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="shrink-0 flex gap-4 mb-[10px] text-[0.85rem] text-muted">
        <span>전체 <b className="font-bold text-ink">{stats.total}</b></span>
        <span>진행 중 <b className="font-bold text-ink">{stats.active}</b></span>
        <span>완료 <b className="font-bold text-ink">{stats.completed}</b></span>
      </div>

      <ul className="list-none flex flex-col gap-[10px] flex-1 min-h-0 overflow-y-auto pr-0.5 pb-2 todo-scroll">
        {filteredTodos.length === 0 && (
          <li className="text-center py-12 text-muted text-[0.95rem]">할 일을 추가해보세요!</li>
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

      <section className="shrink-0 pt-3 pb-6 border-t border-line bg-base">
        <div className="flex gap-2">
          <input
            type="text"
            className={[
              'flex-1 h-12 px-4 border-2 rounded-xl text-[0.95rem] text-ink bg-surface outline-none transition-colors focus:border-primary',
              showError ? 'border-danger' : 'border-line',
            ].join(' ')}
            placeholder="할 일을 입력하세요..."
            maxLength={100}
            value={inputText}
            onChange={handleInputChange}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="h-12 px-5 bg-primary text-white rounded-xl text-[0.9rem] font-semibold cursor-pointer transition-[opacity,transform] whitespace-nowrap active:scale-[0.97] hover:bg-primary-light"
            onClick={addTodo}
          >추가</button>
        </div>
        {showError && (
          <p className="mt-2 px-3 py-2 bg-danger-light text-danger rounded-lg text-[0.85rem] font-medium">
            할 일을 입력해주세요.
          </p>
        )}
      </section>
    </div>
  )
}

export default App
