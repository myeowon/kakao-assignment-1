'use client'

import { useState, useRef } from 'react'
import { cn } from '@/lib/cn'
import { Button } from './ui/Button'
import TodoEditForm from './TodoEditForm'
import { Todo } from '@/types/todo'

interface Props {
  todo: Todo
  onToggle: (id: number) => void
  onDelete: (id: number) => void
  onEdit: (id: number, text: string, date: string) => void
  draggedIdRef: React.RefObject<number | null>
  draggedCompletedRef: React.RefObject<boolean | null>
  onReorder: (fromId: number, toId: number, insertBefore: boolean) => void
}

export default function TodoItem({ todo, onToggle, onDelete, onEdit, draggedIdRef, draggedCompletedRef, onReorder }: Props) {
  const [isEditing, setIsEditing] = useState(false)
  const liRef = useRef<HTMLLIElement>(null)

  function removeDragIndicators() {
    liRef.current?.classList.remove('drag-over-top', 'drag-over-bottom')
  }

  function handleSave(text: string, date: string) {
    onEdit(todo.id, text, date)
    setIsEditing(false)
  }

  const dragHandlers = {
    onDragStart(e: React.DragEvent) {
      draggedIdRef.current = todo.id
      draggedCompletedRef.current = todo.completed
      e.dataTransfer.effectAllowed = 'move'
      requestAnimationFrame(() => liRef.current?.classList.add('is-dragging'))
    },
    onDragEnd() {
      if (liRef.current) {
        liRef.current.draggable = false
        liRef.current.classList.remove('is-dragging')
      }
      draggedIdRef.current = null
      draggedCompletedRef.current = null
      removeDragIndicators()
    },
    onDragOver(e: React.DragEvent) {
      if (draggedIdRef.current === null || draggedIdRef.current === todo.id) return
      if (draggedCompletedRef.current !== todo.completed) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      const midY = liRef.current!.getBoundingClientRect().top + liRef.current!.offsetHeight / 2
      liRef.current!.classList.toggle('drag-over-top', e.clientY < midY)
      liRef.current!.classList.toggle('drag-over-bottom', e.clientY >= midY)
    },
    onDragLeave(e: React.DragEvent) {
      if (!liRef.current?.contains(e.relatedTarget as Node)) removeDragIndicators()
    },
    onDrop(e: React.DragEvent) {
      e.preventDefault()
      if (draggedIdRef.current === null || draggedIdRef.current === todo.id) return
      if (draggedCompletedRef.current !== todo.completed) return
      const midY = liRef.current!.getBoundingClientRect().top + liRef.current!.offsetHeight / 2
      onReorder(draggedIdRef.current, todo.id, e.clientY < midY)
      removeDragIndicators()
    },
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
        type="button"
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
