export interface Todo {
  id: number
  text: string
  completed: boolean
  date: string
  order: number
}

export type FilterType = 'all' | 'active' | 'completed'
