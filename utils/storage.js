const STORAGE_KEY = 'my-todo-app';

/**
 * 현재 todos 배열과 nextId를 로컬스토리지에 저장한다.
 */
export function saveTodos(todos, nextId) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos, nextId }));
}

/**
 * 로컬스토리지에서 데이터를 불러와 { todos, nextId } 객체로 반환한다.
 * 데이터가 없거나 파싱에 실패하면 초기값을 반환한다.
 */
export function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { todos: [], nextId: 1 };
    const data = JSON.parse(raw);
    return {
      todos:  Array.isArray(data.todos)            ? data.todos  : [],
      nextId: typeof data.nextId === 'number'      ? data.nextId : 1,
    };
  } catch {
    return { todos: [], nextId: 1 };
  }
}
