import { Suspense } from 'react'
import { getTodos, getWeekActiveCounts } from '@/app/actions'
import { toDateString, getMondayOfWeek, getWeekDates } from '@/utils/dateUtils'
import { FilterType } from '@/types/todo'
import TodoPageClient from './TodoPageClient'

export default async function TodosPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; filter?: string; search?: string }>
}) {
  const { date: dateParam, filter: filterParam, search } = await searchParams

  const todayStr = toDateString(new Date())
  const selectedDate = dateParam ?? todayStr
  const filter = (filterParam as FilterType) ?? 'all'
  const weekStartDate = getMondayOfWeek(selectedDate)
  const weekDates = getWeekDates(weekStartDate)

  const [todos, weekActiveCounts] = await Promise.all([
    getTodos(selectedDate, filter, search),
    getWeekActiveCounts(weekDates),
  ])

  return (
    <Suspense>
      <TodoPageClient
        key={`${selectedDate}-${filter}-${search ?? ''}`}
        todos={todos}
        selectedDate={selectedDate}
        weekStartDate={weekStartDate}
        todayStr={todayStr}
        filter={filter}
        search={search ?? ''}
        weekActiveCounts={weekActiveCounts}
      />
    </Suspense>
  )
}
