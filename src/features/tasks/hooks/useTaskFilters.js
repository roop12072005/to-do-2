import { useState } from 'react'
import { filterTasks, hasActiveFilters } from '../utils/filterTasks'

export function useTaskFilters(tasks) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const filteredTasks = filterTasks(tasks, {
    statusFilter,
    searchQuery,
    categoryFilter,
  })

  const filtersActive = hasActiveFilters({
    statusFilter,
    searchQuery,
    categoryFilter,
  })

  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    filteredTasks,
    filtersActive,
  }
}
