import { sortTasksByOrder } from './sortTasks'

export function filterTasks(tasks, { statusFilter, searchQuery, categoryFilter }) {
  const query = searchQuery.trim().toLowerCase()
  const sorted = sortTasksByOrder(tasks)

  return sorted.filter((task) => {
    if (statusFilter === 'active' && task.completed) return false
    if (statusFilter === 'completed' && !task.completed) return false

    if (categoryFilter !== 'all' && task.category !== categoryFilter) {
      return false
    }

    if (query && !task.text.toLowerCase().includes(query)) {
      return false
    }

    return true
  })
}

export function hasActiveFilters({ statusFilter, searchQuery, categoryFilter }) {
  return (
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    searchQuery.trim().length > 0
  )
}
