import { createContext, useContext } from 'react'
import { useTasks } from '../hooks/useTasks'

const TasksContext = createContext(null)

export function TasksProvider({ children }) {
  const value = useTasks()
  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}

export function useTasksContext() {
  const context = useContext(TasksContext)

  if (!context) {
    throw new Error('useTasksContext must be used within TasksProvider')
  }

  return context
}
