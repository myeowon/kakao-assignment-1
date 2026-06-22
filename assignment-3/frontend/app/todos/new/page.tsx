import { Suspense } from 'react'
import { toDateString } from '@/utils/dateUtils'
import NewTodoClient from './NewTodoClient'

export default async function NewTodoPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>
}) {
  const { date } = await searchParams
  const defaultDate = date ?? toDateString(new Date())

  return (
    <Suspense>
      <NewTodoClient defaultDate={defaultDate} />
    </Suspense>
  )
}
