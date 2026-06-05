export function loadFromStorage() {
  try {
    const raw = localStorage.getItem('todos')
    if (!raw) return { todos: [], nextId: 1 }
    return JSON.parse(raw)
  } catch {
    return { todos: [], nextId: 1 }
  }
}

export function saveToStorage(todos, nextId) {
  localStorage.setItem('todos', JSON.stringify({ todos, nextId }))
}

export function loadWeekStart() {
  return localStorage.getItem('weekStartDate')
}

export function saveWeekStart(weekStartDate) {
  localStorage.setItem('weekStartDate', weekStartDate)
}
