'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import WeekView from '@/components/WeekView'
import TodoList from '@/components/TodoList'
import SearchOverlay from '@/components/SearchOverlay'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/cn'
import {
  getWeekDates,
  formatDisplayDate,
  formatWeekRange,
  addDays,
  getMondayOfWeek,
} from '@/utils/dateUtils'
import { Todo, FilterType } from '@/types/todo'

const FILTERS: { value: FilterType; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
]

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '/api'

interface Props {
  todos: Todo[]
  selectedDate: string
  weekStartDate: string
  todayStr: string
  filter: FilterType
  search: string
  weekActiveCounts: Record<string, number>
}

export default function TodoPageClient({
  todos: initialTodos,
  selectedDate,
  todayStr,
  filter,
  search: initialSearch,
  weekActiveCounts: initialCounts,
}: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [todos, setTodos] = useState<Todo[]>(initialTodos)
  const [activeCounts, setActiveCounts] = useState<Record<string, number>>(initialCounts)
  const [inputText, setInputText] = useState('')
  const [showError, setShowError] = useState(false)
  const [isComposing, setIsComposing] = useState(false)
  const [searchInput, setSearchInput] = useState(initialSearch)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => { setTodos(initialTodos) }, [initialTodos])
  useEffect(() => { setActiveCounts(initialCounts) }, [initialCounts])

  const weekStartDate = getMondayOfWeek(selectedDate)
  const isToday = selectedDate === todayStr

  const stats = {
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  }

  function buildParams(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString())
    for (const [k, v] of Object.entries(overrides)) {
      if (v) params.set(k, v)
      else params.delete(k)
    }
    return params
  }

  function navigate(date: string) {
    startTransition(() =>
      router.push(`/todos?${buildParams({ date })}`, { scroll: false })
    )
  }

  function setFilterParam(f: FilterType) {
    startTransition(() =>
      router.push(`/todos?${buildParams({ filter: f })}`, { scroll: false })
    )
  }

  function submitSearch() {
    startTransition(() =>
      router.push(`/todos?${buildParams({ search: searchInput || undefined })}`, { scroll: false })
    )
  }

  function clearSearch() {
    setSearchInput('')
    startTransition(() =>
      router.push(`/todos?${buildParams({ search: undefined })}`, { scroll: false })
    )
  }

  function navigateDate(delta: number) {
    navigate(addDays(selectedDate, delta))
  }

  function navigateWeek(delta: number) {
    navigate(addDays(weekStartDate, delta * 7))
  }

  function goToToday() {
    navigate(todayStr)
  }

  async function handleAdd() {
    if (!inputText.trim()) {
      setShowError(true)
      return
    }
    const text = inputText.trim()
    setInputText('')
    setShowError(false)

    const res = await fetch(`${API_URL}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, date: selectedDate }),
    })
    if (res.ok) {
      const newTodo: Todo = await res.json()
      setTodos(prev => [...prev, newTodo])
      setActiveCounts(prev => ({
        ...prev,
        [selectedDate]: (prev[selectedDate] ?? 0) + 1,
      }))
    }
  }

  async function handleToggle(id: number) {
    const todo = todos.find(t => t.id === id)
    if (!todo) return
    const res = await fetch(`${API_URL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed }),
    })
    if (res.ok) {
      const updated: Todo = await res.json()
      setTodos(prev => prev.map(t => t.id === id ? updated : t))
      const delta = todo.completed ? 1 : -1
      setActiveCounts(prev => ({
        ...prev,
        [todo.date]: Math.max(0, (prev[todo.date] ?? 0) + delta),
      }))
    }
  }

  async function handleDelete(id: number) {
    const todo = todos.find(t => t.id === id)
    if (!todo) return
    const res = await fetch(`${API_URL}/todos/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setTodos(prev => prev.filter(t => t.id !== id))
      if (!todo.completed) {
        setActiveCounts(prev => ({
          ...prev,
          [todo.date]: Math.max(0, (prev[todo.date] ?? 0) - 1),
        }))
      }
    }
  }

  async function handleEdit(id: number, text: string, date: string) {
    const todo = todos.find(t => t.id === id)
    if (!todo) return
    const res = await fetch(`${API_URL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, date }),
    })
    if (res.ok) {
      const updated: Todo = await res.json()
      setTodos(prev => {
        const next = prev.map(t => t.id === id ? updated : t)
        if (date !== selectedDate) return next.filter(t => t.id !== id)
        return next
      })
      if (!todo.completed && date !== todo.date) {
        setActiveCounts(prev => ({
          ...prev,
          [todo.date]: Math.max(0, (prev[todo.date] ?? 0) - 1),
          [date]: (prev[date] ?? 0) + 1,
        }))
      }
    }
  }

  async function handleReorder(fromId: number, toId: number, insertBefore: boolean) {
    const res = await fetch(`${API_URL}/todos/${fromId}/reorder`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to_id: toId, insert_before: insertBefore }),
    })
    if (res.ok) {
      const updated: Todo[] = await res.json()
      setTodos(updated.filter(t => t.date === selectedDate))
    }
  }

  return (
    <div className={cn('w-full max-w-app h-dvh flex flex-col px-4 pt-7', isPending && 'opacity-75')}>
      <header className="mb-4 shrink-0 flex items-center justify-between">
        <h1 className="text-title font-bold text-primary tracking-title">My Todo</h1>
        <button
          type="button"
          className="flex items-center gap-1.5 h-9 px-3 rounded-xl bg-primary-bg text-primary hover:bg-primary-hover transition-colors"
          onClick={() => setIsSearchOpen(true)}
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <span className="text-meta font-semibold">전체 검색</span>
        </button>
      </header>

      {isSearchOpen && (
        <SearchOverlay
          currentFilter={filter}
          onClose={() => setIsSearchOpen(false)}
        />
      )}

      <WeekView
        weekDates={getWeekDates(weekStartDate)}
        selectedDate={selectedDate}
        todayStr={todayStr}
        activeCounts={activeCounts}
        weekRangeLabel={formatWeekRange(weekStartDate)}
        onSelectDate={navigate}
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
            type="button"
            className={cn(
              'flex-1 h-9 rounded-lg text-tab cursor-pointer transition-colors whitespace-nowrap',
              filter === value
                ? 'bg-primary text-white font-bold hover:bg-primary-light'
                : 'font-medium text-muted bg-transparent hover:bg-primary-bg hover:text-primary',
            )}
            onClick={() => setFilterParam(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="shrink-0 flex items-center gap-2 mb-2.5">
        <div className="flex gap-4 text-label text-muted">
          <span>전체 <b className="font-bold text-ink">{stats.total}</b></span>
          <span>진행 중 <b className="font-bold text-ink">{stats.active}</b></span>
          <span>완료 <b className="font-bold text-ink">{stats.completed}</b></span>
        </div>
        <div className="flex gap-1.5 ml-auto">
          <Input
            type="text"
            className="h-8 px-3 rounded-lg text-meta w-36"
            placeholder="검색..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submitSearch() }}
          />
          {searchInput && (
            <button
              type="button"
              className="text-meta text-muted hover:text-ink px-1"
              onClick={clearSearch}
            >✕</button>
          )}
          <Button variant="ghost" size="sm" onClick={submitSearch}>검색</Button>
        </div>
      </div>

      {initialSearch && (
        <p className="shrink-0 mb-1.5 text-meta text-muted">
          <span className="font-semibold text-primary">"{initialSearch}"</span> 검색 결과
        </p>
      )}

      <TodoList
        todos={todos}
        filter={filter}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onEdit={handleEdit}
        onReorder={handleReorder}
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
            onChange={e => {
              setInputText(e.target.value)
              if (e.target.value.trim()) setShowError(false)
            }}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={e => { if (!isComposing && e.key === 'Enter') handleAdd() }}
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
