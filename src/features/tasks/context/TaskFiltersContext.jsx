import { createContext, useContext } from 'react'
import { useTaskFilters } from '../hooks/useTaskFilters'

const TaskFiltersContext = createContext(null)

export function TaskFiltersProvider({ tasks, children }) {
  const value = useTaskFilters(tasks)
  return (
    <TaskFiltersContext.Provider value={value}>{children}</TaskFiltersContext.Provider>
  )
}

export function useTaskFiltersContext() {
  const context = useContext(TaskFiltersContext)

  if (!context) {
    throw new Error('useTaskFiltersContext must be used within TaskFiltersProvider')
  }

  return context
}
