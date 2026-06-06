import { useState } from 'react'
import Badge from './Badge'
import { useModal } from '../../../shared/context/ModalContext'
import { useTasksContext } from '../context/TasksContext'
import { CATEGORIES, PRIORITIES, PRIORITY_LABELS } from '../constants/taskOptions'

function formatDueDate(dateStr) {
  if (!dateStr) return null
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function TodoItem({
  task,
  draggable = false,
  isDragging = false,
  isDropTarget = false,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}) {
  const { toggleTask, updateTask, deleteTask } = useTasksContext()
  const { openConfirmModal } = useModal()
  const [isEditing, setIsEditing] = useState(false)
  const [justToggled, setJustToggled] = useState(false)
  const [editForm, setEditForm] = useState({
    text: task.text,
    category: task.category || 'Personal',
    dueDate: task.dueDate || '',
    priority: task.priority || 'medium',
  })

  const isTemp = String(task.id).startsWith('temp-')

  function startEdit() {
    setEditForm({
      text: task.text,
      category: task.category || 'Personal',
      dueDate: task.dueDate || '',
      priority: task.priority || 'medium',
    })
    setIsEditing(true)
  }

  async function saveEdit() {
    try {
      await updateTask(task.id, editForm)
      setIsEditing(false)
    } catch {
      // Keep edit mode open on failure.
    }
  }

  function cancelEdit() {
    setEditForm({
      text: task.text,
      category: task.category || 'Personal',
      dueDate: task.dueDate || '',
      priority: task.priority || 'medium',
    })
    setIsEditing(false)
  }

  function updateField(field, value) {
    setEditForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleEditKeyDown(e) {
    if (e.key === 'Enter' && e.target.tagName !== 'SELECT') {
      e.preventDefault()
      saveEdit()
    }
    if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  async function handleToggle() {
    setJustToggled(true)
    await toggleTask(task.id)
    setTimeout(() => setJustToggled(false), 350)
  }

  function handleDeleteClick() {
    openConfirmModal({
      title: 'Delete task?',
      message: `Remove "${task.text}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      onConfirm: () => deleteTask(task.id),
    })
  }

  const dueLabel = formatDueDate(task.dueDate)
  const isOverdue =
    task.dueDate &&
    !task.completed &&
    new Date(task.dueDate + 'T00:00:00') < new Date(new Date().toDateString())

  const itemClass = [
    'todo-item',
    task.completed && 'todo-item--done',
    isOverdue && 'todo-item--overdue',
    isDragging && 'todo-item--dragging',
    isDropTarget && 'todo-item--drop-target',
    justToggled && 'todo-item--pulse',
    isTemp && 'todo-item--pending',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      className={itemClass}
      draggable={draggable && !isEditing}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {draggable && !isEditing && (
        <span className="todo-drag-handle" aria-hidden="true" title="Drag to reorder">
          ⠿
        </span>
      )}

      <input
        type="checkbox"
        className="todo-checkbox"
        checked={task.completed}
        onChange={handleToggle}
        disabled={isTemp}
        aria-label={`Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`}
      />

      {isEditing ? (
        <div className="todo-edit" onKeyDown={handleEditKeyDown}>
          <input
            type="text"
            className="todo-input todo-input--inline"
            value={editForm.text}
            onChange={(e) => updateField('text', e.target.value)}
            autoFocus
            aria-label="Edit task"
          />
          <div className="todo-edit-meta">
            <select
              className="todo-select"
              value={editForm.category}
              onChange={(e) => updateField('category', e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              className="todo-select"
              value={editForm.priority}
              onChange={(e) => updateField('priority', e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="todo-input todo-input--date"
              value={editForm.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
            />
          </div>
          <div className="todo-edit-actions">
            <button type="button" className="btn btn-small" onClick={saveEdit}>
              Save
            </button>
            <button type="button" className="btn btn-small btn-ghost" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="todo-item-body">
          <div className="todo-item-top">
            <span className="todo-text">{task.text}</span>
            <div className="todo-actions">
              <button
                type="button"
                className="btn btn-small btn-ghost"
                onClick={startEdit}
                disabled={task.completed || isTemp}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-small btn-danger"
                onClick={handleDeleteClick}
                disabled={isTemp}
              >
                Delete
              </button>
            </div>
          </div>
          <div className="todo-meta">
            <Badge variant="category">{task.category || 'Personal'}</Badge>
            <Badge variant={`priority-${task.priority || 'medium'}`}>
              {PRIORITY_LABELS[task.priority] || 'Medium'}
            </Badge>
            {dueLabel && (
              <span className={`todo-due ${isOverdue ? 'todo-due--overdue' : ''}`}>
                Due {dueLabel}
              </span>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

export default TodoItem
