import { useState, useRef } from 'react'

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
    liRef.current?.classList.remove('todo-item--drag-over-top', 'todo-item--drag-over-bottom')
  }

  return (
    <li
      ref={liRef}
      className={`todo-item${todo.completed ? ' todo-item--completed' : ''}${isEditing ? ' todo-item--editing' : ''}`}
      onDragStart={(e) => {
        draggedIdRef.current = todo.id
        draggedCompletedRef.current = todo.completed
        e.dataTransfer.effectAllowed = 'move'
        requestAnimationFrame(() => liRef.current?.classList.add('todo-item--dragging'))
      }}
      onDragEnd={() => {
        if (liRef.current) {
          liRef.current.draggable = false
          liRef.current.classList.remove('todo-item--dragging')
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
        liRef.current.classList.toggle('todo-item--drag-over-top', e.clientY < midY)
        liRef.current.classList.toggle('todo-item--drag-over-bottom', e.clientY >= midY)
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
        className="todo-drag-handle"
        title="드래그해서 순서 변경"
        onMouseDown={() => { if (liRef.current) liRef.current.draggable = true }}
        onMouseUp={() => { if (liRef.current) liRef.current.draggable = false }}
      >
        ⠿
      </div>

      <button
        className={`todo-checkbox${todo.completed ? ' checked' : ''}`}
        onClick={() => onToggle(todo.id)}
        title={todo.completed ? '완료 취소' : '완료 처리'}
      />

      {isEditing ? (
        <div className="todo-edit-content">
          <input
            type="text"
            className="todo-edit-input"
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
            autoFocus
            maxLength={100}
          />
          <div className="todo-edit-date-row">
            <span>날짜</span>
            <input
              type="date"
              className="todo-edit-date"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <span className="todo-text">{todo.text}</span>
      )}

      <div className="todo-actions">
        {isEditing ? (
          <>
            <button className="btn btn--save" onClick={handleSave}>저장</button>
            <button className="btn btn--cancel" onClick={handleCancel}>취소</button>
          </>
        ) : (
          <>
            <button className="btn btn--edit" onClick={handleStartEdit}>수정</button>
            <button className="btn btn--delete" onClick={() => onDelete(todo.id)}>삭제</button>
          </>
        )}
      </div>
    </li>
  )
}

export default TodoItem
