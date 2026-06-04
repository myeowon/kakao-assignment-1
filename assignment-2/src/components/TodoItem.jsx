import { useState } from 'react'

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)
  const [isComposing, setIsComposing] = useState(false)

  function handleSave() {
    if (!editText.trim()) return
    onEdit(todo.id, editText.trim())
    setIsEditing(false)
  }

  function handleCancel() {
    setEditText(todo.text)
    setIsEditing(false)
  }

  function handleKeyDown(e) {
    if (isComposing) return
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') handleCancel()
  }

  return (
    <li className={`todo-item${todo.completed ? ' todo-item--completed' : ''}${isEditing ? ' todo-item--editing' : ''}`}>
      <button
        className={`todo-checkbox${todo.completed ? ' checked' : ''}`}
        onClick={() => onToggle(todo.id)}
        title={todo.completed ? '완료 취소' : '완료 처리'}
      />

      {isEditing ? (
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
            <button className="btn btn--edit" onClick={() => setIsEditing(true)}>수정</button>
            <button className="btn btn--delete" onClick={() => onDelete(todo.id)}>삭제</button>
          </>
        )}
      </div>
    </li>
  )
}

export default TodoItem
