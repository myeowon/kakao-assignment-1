import { useState } from 'react'
import TodoItem from './components/TodoItem'
import './App.css'

const FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
]

function App() {
  const [todos, setTodos] = useState([])
  const [inputText, setInputText] = useState('')
  const [showError, setShowError] = useState(false)
  const [nextId, setNextId] = useState(1)
  const [isComposing, setIsComposing] = useState(false)
  const [filter, setFilter] = useState('all')

  function addTodo() {
    if (!inputText.trim()) {
      setShowError(true)
      return
    }
    setTodos(prev => [...prev, { id: nextId, text: inputText.trim(), completed: false }])
    setNextId(prev => prev + 1)
    setInputText('')
    setShowError(false)
  }

  function toggleComplete(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function editTodo(id, newText) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text: newText } : t))
  }

  function handleInputChange(e) {
    setInputText(e.target.value)
    if (e.target.value.trim()) setShowError(false)
  }

  function handleKeyDown(e) {
    if (isComposing) return
    if (e.key === 'Enter') addTodo()
  }

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  return (
    <div className="container">
      <header className="header">
        <h1 className="header__title">My Todo</h1>
      </header>

      <div className="filter-tabs">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            className={`filter-tab${filter === value ? ' filter-tab--active' : ''}`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="todo-list">
        {filteredTodos.length === 0 && (
          <li className="empty-message">할 일을 추가해보세요!</li>
        )}
        {filteredTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleComplete}
            onDelete={deleteTodo}
            onEdit={editTodo}
          />
        ))}
      </ul>

      <section className="input-section">
        <div className="input-wrapper">
          <input
            type="text"
            className={`todo-input${showError ? ' input--error' : ''}`}
            placeholder="할 일을 입력하세요..."
            maxLength={100}
            value={inputText}
            onChange={handleInputChange}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
          />
          <button className="btn btn--primary" onClick={addTodo}>추가</button>
        </div>
        {showError && <p className="error-message">할 일을 입력해주세요.</p>}
      </section>
    </div>
  )
}

export default App
