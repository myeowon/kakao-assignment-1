'use server'

import { Todo, FilterType } from '@/types/todo'

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8000'

export async function getTodos(date?: string, filter: FilterType = 'all', search?: string): Promise<Todo[]> {
  const params = new URLSearchParams({ filter })
  if (date) params.set('date', date)
  if (search) params.set('search', search)
  const res = await fetch(`${BACKEND_URL}/todos?${params}`, { cache: 'no-store' })
  if (!res.ok) throw new Error('할 일 목록을 불러오지 못했습니다.')
  return res.json()
}

export async function getTodoById(id: number): Promise<Todo> {
  const res = await fetch(`${BACKEND_URL}/todos/${id}`, { cache: 'no-store' })
  if (!res.ok) throw new Error('할 일을 불러오지 못했습니다.')
  return res.json()
}

export async function getWeekActiveCounts(weekDates: string[]): Promise<Record<string, number>> {
  const results = await Promise.all(
    weekDates.map(async (date) => {
      const params = new URLSearchParams({ date, filter: 'active' })
      const res = await fetch(`${BACKEND_URL}/todos?${params}`, { cache: 'no-store' })
      if (!res.ok) return [date, 0] as [string, number]
      const todos: Todo[] = await res.json()
      return [date, todos.length] as [string, number]
    })
  )
  return Object.fromEntries(results)
}
