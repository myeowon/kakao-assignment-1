import { useState, useRef } from 'react'
import { cn } from '../lib/cn'
import { Button } from './ui/Button'

function TodoItem({ todo, onToggle, onDelete, onEdit, draggedIdRef, draggedCompletedRef, onReorder }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)
  const [editDate, setEditDate] = useState(todo.date)
  const [isComposing, setIsComposing] = useState(false)
  const liRef = useRef(null)

  function handleStartEdit() {
    setEditText(todo.text)
    setEditDate(todo.date)
    setIsEditing(true)
  }

  function handleSave() {
    if (!editText.trim()) return
    onEdit(todo.id, editText.trim(), editDate)
    setIsEditing(false)
  }

  function handleCancel() {
    setIsEditing(false)
  }

  function handleKeyDown(e) {
    if (isComposing) return
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') handleCancel()
  }

  function removeDragIndicators() {
    liRef.current?.classList.remove('drag-over-top', 'drag-over-bottom')
  }

  return (
    <li
      ref={liRef}
      className={cn(
        'flex gap-3 px-4 py-3.5 bg-surface rounded-xl transition-opacity',
        todo.completed && 'opacity-65',
        isEditing ? 'items-start' : 'items-center',
      )}
      onDragStart={(e) => {
        draggedIdRef.current = todo.id
        draggedCompletedRef.current = todo.completed
        e.dataTransfer.effectAllowed = 'move'
        requestAnimationFrame(() => liRef.current?.classList.add('is-dragging'))
      }}
      onDragEnd={() => {
        if (liRef.current) {
          liRef.current.draggable = false
          liRef.current.classList.remove('is-dragging')
        }
        draggedIdRef.current = null
        draggedCompletedRef.current = null
        removeDragIndicators()
      }}
      onDragOver={(e) => {
        if (draggedIdRef.current === null || draggedIdRef.current === todo.id) return
        if (draggedCompletedRef.current !== todo.completed) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        const midY = liRef.current.getBoundingClientRect().top + liRef.current.offsetHeight / 2
        liRef.current.classList.toggle('drag-over-top', e.clientY < midY)
        liRef.current.classList.toggle('drag-over-bottom', e.clientY >= midY)
      }}
      onDragLeave={(e) => {
        if (!liRef.current?.contains(e.relatedTarget)) removeDragIndicators()
      }}
      onDrop={(e) => {
        e.preventDefault()
        if (draggedIdRef.current === null || draggedIdRef.current === todo.id) return
        if (draggedCompletedRef.current !== todo.completed) return
        const midY = liRef.current.getBoundingClientRect().top + liRef.current.offsetHeight / 2
        onReorder(draggedIdRef.current, todo.id, e.clientY < midY)
        removeDragIndicators()
      }}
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
        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <input
            type="text"
            className="w-full h-btn-sm px-2.5 border-2 border-primary rounded-lg text-body text-ink outline-none"
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
            autoFocus
            maxLength={100}
          />
          <div className="flex items-center gap-2 text-meta font-medium text-muted">
            <span>날짜</span>
            <input
              type="date"
              className="flex-1 h-input-date px-2 border-thin border-line rounded-md text-meta text-ink outline-none cursor-pointer focus:border-primary"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <span className={cn('flex-1 text-body leading-body break-all', todo.completed && 'line-through text-muted')}>
          {todo.text}
        </span>
      )}

      <div className={cn('flex gap-1.5 shrink-0', isEditing && 'mt-1')}>
        {isEditing ? (
          <>
            <Button variant="primary" onClick={handleSave}>저장</Button>
            <Button variant="neutral" onClick={handleCancel}>취소</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={handleStartEdit}>수정</Button>
            <Button variant="ghost" onClick={() => onDelete(todo.id)}>삭제</Button>
          </>
        )}
      </div>
    </li>
  )
}

export default TodoItem
