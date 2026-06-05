import { useRef } from 'react'
import TodoItem from './TodoItem'

function TodoList({ todos, filter, selectedDate, onToggle, onDelete, onEdit, onReorder }) {
  const draggedIdRef = useRef(null)
  const draggedCompletedRef = useRef(null)

  const filtered = todos
    .filter(t => t.date === selectedDate)
    .filter(t => {
      if (filter === 'active') return !t.completed
      if (filter === 'completed') return t.completed
      return true
    })
    .sort((a, b) => filter === 'all' ? a.completed - b.completed : 0)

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

export default TodoList
