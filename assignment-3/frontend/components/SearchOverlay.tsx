'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Todo, FilterType } from '@/types/todo'
import { cn } from '@/lib/cn'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '/api'

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토']

function shortDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const day = DAY_NAMES[new Date(y, m - 1, d).getDay()]
  return `${m}/${d} (${day})`
}

interface ResultItemProps {
  todo: Todo
  onNavigate: (date: string) => void
  onToggle: (id: number) => void
}

function ResultItem({ todo, onNavigate, onToggle }: ResultItemProps) {
  return (
    <li
      className={cn(
        'flex items-center gap-3 px-4 py-3.5 bg-surface rounded-xl',
        todo.completed && 'opacity-65',
      )}
    >
      <button
        type="button"
        className={cn(
          'shrink-0 size-checkbox rounded-full border-2 cursor-pointer flex items-center justify-center transition-colors hover:border-primary',
          todo.completed ? 'bg-primary border-primary' : 'bg-transparent border-line',
        )}
        onClick={() => onToggle(todo.id)}
        title={todo.completed ? '완료 취소' : '완료 처리'}
      >
        {todo.completed && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <polyline points="1,6 4,7.5 9,1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <button
        type="button"
        className={cn(
          'flex-1 text-body leading-body break-all text-left cursor-pointer hover:text-primary transition-colors',
          todo.completed && 'line-through text-muted',
        )}
        onClick={() => onNavigate(todo.date)}
      >
        {todo.text}
      </button>

      <span className="shrink-0 text-meta font-semibold bg-primary-bg text-primary h-btn-sm w-24 flex items-center justify-center rounded-lg">
        {shortDate(todo.date)}
      </span>
    </li>
  )
}

interface Props {
  currentFilter: FilterType
  onClose: () => void
}

export default function SearchOverlay({ currentFilter, onClose }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [localQuery, setLocalQuery] = useState('')
  const [results, setResults] = useState<Todo[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function submitSearch() {
    if (!localQuery.trim()) return
    setIsLoading(true)
    setHasSearched(true)
    const res = await fetch(`${API_URL}/todos?search=${encodeURIComponent(localQuery.trim())}`)
    setIsLoading(false)
    if (res.ok) setResults(await res.json())
  }

  function handleNavigate(date: string) {
    startTransition(() =>
      router.push(`/todos?date=${date}&filter=${currentFilter}`, { scroll: false })
    )
    onClose()
  }

  async function handleToggle(id: number) {
    const todo = results.find(t => t.id === id)
    if (!todo) return
    const res = await fetch(`${API_URL}/todos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed }),
    })
    if (res.ok) {
      const updated: Todo = await res.json()
      setResults(prev => prev.map(t => t.id === id ? updated : t))
    }
  }

  function clearQuery() {
    setLocalQuery('')
    setResults([])
    setHasSearched(false)
  }

  const hasQuery = localQuery.trim().length > 0

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-app bg-base flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 pt-7 pb-3 shrink-0">
          <div className="flex-1 min-w-0 flex items-center gap-2 bg-surface border-2 border-line rounded-xl px-3 h-12 focus-within:border-primary transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-muted shrink-0">
              <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              ref={inputRef}
              type="text"
              className="flex-1 outline-none text-body text-ink bg-transparent"
              placeholder="전체 날짜에서 검색..."
              value={localQuery}
              onChange={e => setLocalQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') submitSearch()
                if (e.key === 'Escape') onClose()
              }}
            />
            {localQuery && (
              <button type="button" className="text-muted hover:text-ink" onClick={clearQuery}>
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            className="shrink-0 size-12 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary-light transition-colors"
            onClick={onClose}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 2L12 12M12 2L2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 todo-scroll">
          {!hasQuery && (
            <p className="text-center py-12 text-muted text-body">검색어를 입력하세요</p>
          )}
          {hasQuery && !hasSearched && (
            <p className="text-center py-12 text-muted text-body">Enter를 눌러 검색하세요</p>
          )}
          {isLoading && (
            <p className="text-center py-12 text-muted text-body">검색 중...</p>
          )}
          {!isLoading && hasSearched && results.length === 0 && (
            <p className="text-center py-12 text-muted text-body">검색 결과가 없어요</p>
          )}
          {!isLoading && hasSearched && results.length > 0 && (
            <>
              <p className="text-center text-meta text-muted mb-2.5">
                투두를 클릭하면 해당 날짜의 목록으로 이동해요
              </p>
              <ul className="flex flex-col gap-2.5">
                {results.map(todo => (
                  <ResultItem
                    key={todo.id}
                    todo={todo}
                    onNavigate={handleNavigate}
                    onToggle={handleToggle}
                  />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
