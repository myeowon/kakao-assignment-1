import { useState, useRef } from 'react'

const btnBase = 'h-[34px] px-3 rounded-lg text-[0.82rem] font-semibold cursor-pointer transition-[opacity,transform] whitespace-nowrap active:scale-[0.97]'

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
      className={[
        'flex gap-3 px-4 py-[14px] bg-surface rounded-xl shadow-card transition-opacity',
        todo.completed ? 'opacity-[0.65]' : '',
        isEditing ? 'items-start' : 'items-center',
      ].join(' ')}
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
        className={['shrink-0 w-[18px] text-center text-[1.1rem] text-line cursor-grab select-none transition-colors hover:text-muted active:cursor-grabbing', isEditing ? 'mt-[7px]' : ''].join(' ')}
        title="드래그해서 순서 변경"
        onMouseDown={() => { if (liRef.current) liRef.current.draggable = true }}
        onMouseUp={() => { if (liRef.current) liRef.current.draggable = false }}
      >
        ⠿
      </div>

      <button
        className={[
          'shrink-0 size-[22px] rounded-full border-2 cursor-pointer flex items-center justify-center transition-[background-color,border-color] hover:border-primary',
          todo.completed ? 'bg-primary border-primary' : 'bg-transparent border-line',
          isEditing ? 'mt-[7px]' : '',
        ].join(' ')}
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
            className="w-full h-[34px] px-[10px] border-2 border-primary rounded-lg text-[0.95rem] text-ink outline-none"
            value={editText}
            onChange={e => setEditText(e.target.value)}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
            autoFocus
            maxLength={100}
          />
          <div className="flex items-center gap-2 text-[0.82rem] font-medium text-muted">
            <span>날짜</span>
            <input
              type="date"
              className="flex-1 h-[30px] px-2 border-[1.5px] border-line rounded-md text-[0.82rem] text-ink outline-none cursor-pointer focus:border-primary"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <span className={['flex-1 text-[0.95rem] leading-[1.4] break-all', todo.completed ? 'line-through text-muted' : ''].join(' ')}>
          {todo.text}
        </span>
      )}

      <div className={['flex gap-1.5 shrink-0', isEditing ? 'mt-1' : ''].join(' ')}>
        {isEditing ? (
          <>
            <button className={`${btnBase} bg-primary text-white hover:bg-primary-light`} onClick={handleSave}>저장</button>
            <button className={`${btnBase} bg-[#f0f0f0] text-muted hover:bg-[#e5e5e5]`} onClick={handleCancel}>취소</button>
          </>
        ) : (
          <>
            <button className={`${btnBase} bg-primary-bg text-primary hover:bg-[#e0d0fa]`} onClick={handleStartEdit}>수정</button>
            <button className={`${btnBase} bg-primary-bg text-primary hover:bg-[#e0d0fa]`} onClick={() => onDelete(todo.id)}>삭제</button>
          </>
        )}
      </div>
    </li>
  )
}

export default TodoItem
