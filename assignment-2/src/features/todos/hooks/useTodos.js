import { useState, useEffect } from 'react'
import { loadFromStorage, saveToStorage } from '../../../utils/storage'

export function useTodos() {
  const [todos, setTodos] = useState(() => loadFromStorage().todos)
  const [nextId, setNextId] = useState(() => loadFromStorage().nextId)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    saveToStorage(todos, nextId)
  }, [todos, nextId])

  function addTodo(text, date) {
    setTodos(prev => [...prev, { id: nextId, text, completed: false, date }])
    setNextId(prev => prev + 1)
  }

  function toggleComplete(id) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function editTodo(id, newText, newDate) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text: newText, date: newDate } : t))
  }

  function reorderTodo(fromId, toId, insertBefore) {
    setTodos(prev => {
      const arr = [...prev]
      const fromIndex = arr.findIndex(t => t.id === fromId)
      const [dragged] = arr.splice(fromIndex, 1)
      const toIndex = arr.findIndex(t => t.id === toId)
      arr.splice(insertBefore ? toIndex : toIndex + 1, 0, dragged)
      return arr
    })
  }

  return { todos, filter, setFilter, addTodo, toggleComplete, deleteTodo, editTodo, reorderTodo }
}
