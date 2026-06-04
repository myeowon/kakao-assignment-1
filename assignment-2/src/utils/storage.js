export function loadFromStorage() {
  try {
    const raw = localStorage.getItem('todos')
    if (!raw) return { todos: [], nextId: 1 }
    return JSON.parse(raw)
  } catch {
    return { todos: [], nextId: 1 }
  }
}
