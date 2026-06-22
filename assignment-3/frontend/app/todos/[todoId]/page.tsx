import { Suspense } from 'react'
import { getTodoById } from '@/app/actions'
import EditTodoClient from './EditTodoClient'

export default async function EditTodoPage({
  params,
}: {
  params: Promise<{ todoId: string }>
}) {
  const { todoId } = await params
  const todo = await getTodoById(Number(todoId))

  return (
    <Suspense>
      <EditTodoClient todo={todo} />
    </Suspense>
  )
}
