import { request } from '../../../api/httpClient'

export function fetchTasks() {
  return request('/tasks')
}

export function createTask(task) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify({
      text: task.text,
      completed: false,
      category: task.category,
      dueDate: task.dueDate,
      priority: task.priority,
      order: task.order,
    }),
  })
}

export function patchTask(id, updates) {
  return request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export function removeTask(id) {
  return request(`/tasks/${id}`, {
    method: 'DELETE',
  })
}
