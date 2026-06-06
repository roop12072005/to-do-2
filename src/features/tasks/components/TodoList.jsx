import { useState } from 'react'
import TodoItem from './TodoItem'
import { useTasksContext } from '../context/TasksContext'
import { useTaskFiltersContext } from '../context/TaskFiltersContext'

function TodoList() {
  const { tasks, reorderTasks } = useTasksContext()
  const { filteredTasks, filtersActive } = useTaskFiltersContext()
  const [dragId, setDragId] = useState(null)
  const [dropTargetId, setDropTargetId] = useState(null)

  const canReorder = !filtersActive
  const displayTasks = canReorder ? tasks : filteredTasks

  if (tasks.length === 0) {
    return (
      <p className="todo-empty" role="status">
        No tasks yet. Create one above.
      </p>
    )
  }

  if (displayTasks.length === 0) {
    return (
      <p className="todo-empty" role="status">
        No tasks match your filters. Try adjusting search or filters.
      </p>
    )
  }

  function handleDragStart(e, id) {
    if (!canReorder) return
    setDragId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(id))
  }

  function handleDragEnd() {
    setDragId(null)
    setDropTargetId(null)
  }

  function handleDragOver(e, id) {
    if (!canReorder || !dragId) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (id !== dragId) setDropTargetId(id)
  }

  function handleDrop(e, targetId) {
    e.preventDefault()
    if (!canReorder || !dragId || dragId === targetId) return
    reorderTasks(dragId, targetId)
    setDragId(null)
    setDropTargetId(null)
  }

  return (
    <>
      {canReorder && (
        <p className="todo-hint" role="note">
          Drag the handle to reorder tasks
        </p>
      )}
      <ul className="todo-list">
        {displayTasks.map((task) => (
          <TodoItem
            key={task.id}
            task={task}
            draggable={canReorder}
            isDragging={dragId === task.id}
            isDropTarget={dropTargetId === task.id}
            onDragStart={(e) => handleDragStart(e, task.id)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => handleDragOver(e, task.id)}
            onDrop={(e) => handleDrop(e, task.id)}
          />
        ))}
      </ul>
    </>
  )
}

export default TodoList
