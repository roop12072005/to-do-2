import { useEffect, useState } from 'react'
import {
  createTask,
  fetchTasks,
  patchTask,
  removeTask,
} from '../api/tasksApi'
import { getNextOrder, sortTasksByOrder } from '../utils/sortTasks'

export function useTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadTasks()
  }, [])

  async function loadTasks() {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchTasks()
      setTasks(sortTasksByOrder(data))
    } catch (err) {
      setError(err.message || 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  async function addTask(taskData) {
    const trimmed = taskData.text.trim()
    if (!trimmed) return

    const order = getNextOrder(tasks)
    const tempId = `temp-${Date.now()}`
    const optimisticTask = {
      id: tempId,
      text: trimmed,
      completed: false,
      category: taskData.category,
      dueDate: taskData.dueDate,
      priority: taskData.priority,
      order,
    }

    setTasks((prev) => sortTasksByOrder([...prev, optimisticTask]))
    setIsSaving(true)
    setError(null)

    try {
      const newTask = await createTask({ ...taskData, text: trimmed, order })
      setTasks((prev) =>
        sortTasksByOrder(prev.map((t) => (t.id === tempId ? newTask : t))),
      )
    } catch (err) {
      setTasks((prev) => prev.filter((t) => t.id !== tempId))
      setError(err.message || 'Failed to create task')
      throw err
    } finally {
      setIsSaving(false)
    }
  }

  async function toggleTask(id) {
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    const previous = tasks
    const optimistic = { ...task, completed: !task.completed }

    setTasks((prev) => prev.map((t) => (t.id === id ? optimistic : t)))
    setError(null)

    try {
      const updated = await patchTask(id, { completed: optimistic.completed })
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTasks(previous)
      setError(err.message || 'Failed to update task')
    }
  }

  async function updateTask(id, updates) {
    const trimmed = updates.text?.trim()
    if (!trimmed) return

    const previous = tasks
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    const optimistic = { ...task, ...updates, text: trimmed }

    setTasks((prev) => prev.map((t) => (t.id === id ? optimistic : t)))
    setError(null)

    try {
      const updated = await patchTask(id, { ...updates, text: trimmed })
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTasks(previous)
      setError(err.message || 'Failed to update task')
      throw err
    }
  }

  async function deleteTask(id) {
    const previous = tasks

    setTasks((prev) => prev.filter((t) => t.id !== id))
    setError(null)

    try {
      await removeTask(id)
    } catch (err) {
      setTasks(previous)
      setError(err.message || 'Failed to delete task')
    }
  }

  async function reorderTasks(fromId, toId) {
    const sorted = sortTasksByOrder(tasks)
    const fromIndex = sorted.findIndex((t) => t.id === fromId)
    const toIndex = sorted.findIndex((t) => t.id === toId)

    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return

    const reordered = [...sorted]
    const [moved] = reordered.splice(fromIndex, 1)
    reordered.splice(toIndex, 0, moved)

    const withOrder = reordered.map((task, index) => ({
      ...task,
      order: index + 1,
    }))

    const previous = tasks
    setTasks(withOrder)
    setError(null)

    const changed = withOrder.filter((task) => {
      const orig = previous.find((t) => t.id === task.id)
      return orig?.order !== task.order
    })

    try {
      await Promise.all(
        changed.map((task) => patchTask(task.id, { order: task.order })),
      )
    } catch (err) {
      setTasks(previous)
      setError(err.message || 'Failed to reorder tasks')
    }
  }

  const sortedTasks = sortTasksByOrder(tasks)
  const activeCount = tasks.filter((t) => !t.completed).length

  return {
    tasks: sortedTasks,
    loading,
    error,
    isSaving,
    activeCount,
    loadTasks,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    reorderTasks,
  }
}
