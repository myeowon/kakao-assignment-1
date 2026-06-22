'use client'

import { useRef } from 'react'
import TodoItem from './TodoItem'
import { Todo, FilterType } from '@/types/todo'

interface Props {
  todos: Todo[]
  filter: FilterType
  onToggle: (id: number) => void
  onDelete: (id: number) => void
  onEdit: (id: number, text: string, date: string) => void
  onReorder: (fromId: number, toId: number, insertBefore: boolean) => void
}

export default function TodoList({ todos, filter, onToggle, onDelete, onEdit, onReorder }: Props) {
  const draggedIdRef = useRef<number | null>(null)
  const draggedCompletedRef = useRef<boolean | null>(null)

  const filtered = todos
    .filter(t => {
      if (filter === 'active') return !t.completed
      if (filter === 'completed') return t.completed
      return true
    })
    .sort((a, b) => filter === 'all' ? Number(a.completed) - Number(b.completed) : 0)

  return (
    <ul className="list-none flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto pr-0.5 pb-2 todo-scroll">
      {filtered.length === 0 && (
        <li className="text-center py-12 text-muted text-body">할 일을 추가해보세요!</li>
      )}
      {filtered.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          draggedIdRef={draggedIdRef}
          draggedCompletedRef={draggedCompletedRef}
          onReorder={onReorder}
        />
      ))}
    </ul>
  )
}
