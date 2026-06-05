import { useState } from 'react'
import { useTodos } from './features/todos/hooks/useTodos'
import { useDateNavigation } from './features/calendar/hooks/useDateNavigation'
import WeekView from './features/calendar/components/WeekView'
import TodoList from './features/todos/components/TodoList'
import { Button } from './components/ui/Button'
import { IconButton } from './components/ui/IconButton'
import { Input } from './components/ui/Input'
import { cn } from './lib/cn'
import { getWeekDates, formatDisplayDate, formatWeekRange } from './utils/dateUtils'

const FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
]

function App() {
  const { todos, filter, setFilter, addTodo, toggleComplete, deleteTodo, editTodo, reorderTodo } = useTodos()
  const { selectedDate, weekStartDate, todayStr, navigateDate, navigateWeek, goToToday, setSelectedDate } = useDateNavigation()
  const [inputText, setInputText] = useState('')
  const [showError, setShowError] = useState(false)
  const [isComposing, setIsComposing] = useState(false)

  const isToday = selectedDate === todayStr

  const byDate = todos.filter(t => t.date === selectedDate)
  const stats = {
    total: byDate.length,
    active: byDate.filter(t => !t.completed).length,
    completed: byDate.filter(t => t.completed).length,
  }

  function handleAdd() {
    if (!inputText.trim()) {
      setShowError(true)
      return
    }
    addTodo(inputText.trim(), selectedDate)
    setInputText('')
    setShowError(false)
  }

  function handleInputChange(e) {
    setInputText(e.target.value)
    if (e.target.value.trim()) setShowError(false)
  }

  function handleKeyDown(e) {
    if (isComposing) return
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div className="w-full max-w-app h-dvh flex flex-col px-4 pt-7">
      <header className="mb-4 shrink-0">
        <h1 className="text-title font-bold text-primary tracking-title">My Todo</h1>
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

      <div className="shrink-0 relative flex items-center justify-between mb-3 px-3 py-2.5 bg-surface rounded-xl shadow-card">
        <IconButton size="md" onClick={() => navigateDate(-1)}>&#8249;</IconButton>
        <div
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5 cursor-pointer px-2 py-1 rounded-lg transition-colors whitespace-nowrap hover:bg-primary-bg"
          onClick={goToToday}
          title="클릭하면 오늘로 이동"
        >
          <span className="text-base font-semibold text-ink">{formatDisplayDate(selectedDate)}</span>
          {isToday && (
            <span className="text-badge font-bold text-today bg-today-bg py-0.5 px-2 rounded-pill">오늘</span>
          )}
        </div>
        <IconButton size="md" onClick={() => navigateDate(1)}>&#8250;</IconButton>
      </div>

      <div className="shrink-0 flex gap-1.5 mb-2.5 bg-surface p-1 rounded-xl shadow-card">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            className={cn(
              'flex-1 h-9 rounded-lg text-tab cursor-pointer transition-colors whitespace-nowrap',
              filter === value
                ? 'bg-primary text-white font-bold hover:bg-primary-light'
                : 'font-medium text-muted bg-transparent hover:bg-primary-bg hover:text-primary',
            )}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="shrink-0 flex gap-4 mb-2.5 text-label text-muted">
        <span>전체 <b className="font-bold text-ink">{stats.total}</b></span>
        <span>진행 중 <b className="font-bold text-ink">{stats.active}</b></span>
        <span>완료 <b className="font-bold text-ink">{stats.completed}</b></span>
      </div>

      <TodoList
        todos={todos}
        filter={filter}
        selectedDate={selectedDate}
        onToggle={toggleComplete}
        onDelete={deleteTodo}
        onEdit={editTodo}
        onReorder={reorderTodo}
      />

      <section className="shrink-0 pt-3 pb-6 border-t border-line bg-base">
        <div className="flex gap-2">
          <Input
            type="text"
            className="flex-1 h-12 px-4 rounded-xl text-body"
            error={showError}
            placeholder="할 일을 입력하세요..."
            maxLength={100}
            value={inputText}
            onChange={handleInputChange}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
          />
          <Button variant="primary" size="md" onClick={handleAdd}>추가</Button>
        </div>
        {showError && (
          <p className="mt-2 px-3 py-2 bg-danger-light text-danger rounded-lg text-label font-medium">
            할 일을 입력해주세요.
          </p>
        )}
      </section>
    </div>
  )
}

export default App
