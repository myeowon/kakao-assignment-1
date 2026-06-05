import { useState } from 'react'
import { cn } from '../../../lib/cn'
import { Button } from '../../../components/ui/Button'
import { useDragDrop } from '../hooks/useDragDrop'
import TodoEditForm from './TodoEditForm'

function TodoItem({ todo, onToggle, onDelete, onEdit, draggedIdRef, draggedCompletedRef, onReorder }) {
  const [isEditing, setIsEditing] = useState(false)
  const { liRef, dragHandlers } = useDragDrop({ todo, draggedIdRef, draggedCompletedRef, onReorder })

  function handleSave(text, date) {
    onEdit(todo.id, text, date)
    setIsEditing(false)
  }

  return (
    <li
      ref={liRef}
      className={cn(
        'flex gap-3 px-4 py-3.5 bg-surface rounded-xl transition-opacity',
        todo.completed && 'opacity-65',
        isEditing ? 'items-start' : 'items-center',
      )}
      {...dragHandlers}
    >
      <div
        className={cn('shrink-0 w-drag-handle text-center text-icon text-line cursor-grab select-none transition-colors hover:text-muted active:cursor-grabbing', isEditing && 'mt-edit')}
        title="드래그해서 순서 변경"
        onMouseDown={() => { if (liRef.current) liRef.current.draggable = true }}
        onMouseUp={() => { if (liRef.current) liRef.current.draggable = false }}
      >
        ⠿
      </div>

      <button
        className={cn(
          'shrink-0 size-checkbox rounded-full border-2 cursor-pointer flex items-center justify-center transition-colors hover:border-primary',
          todo.completed ? 'bg-primary border-primary' : 'bg-transparent border-line',
          isEditing && 'mt-edit',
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

      {isEditing ? (
        <TodoEditForm
          initialText={todo.text}
          initialDate={todo.date}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <>
          <span className={cn('flex-1 text-body leading-body break-all', todo.completed && 'line-through text-muted')}>
            {todo.text}
          </span>
          <div className="flex gap-1.5 shrink-0">
            <Button variant="ghost" onClick={() => setIsEditing(true)}>수정</Button>
            <Button variant="ghost" onClick={() => onDelete(todo.id)}>삭제</Button>
          </div>
        </>
      )}
    </li>
  )
}

export default TodoItem
