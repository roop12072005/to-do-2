import { useState } from 'react'
import { useTasksContext } from '../context/TasksContext'
import { CATEGORIES, PRIORITIES } from '../constants/taskOptions'

const defaultForm = {
  text: '',
  category: 'Personal',
  dueDate: '',
  priority: 'medium',
}

function TodoForm() {
  const { addTask, loading, isSaving } = useTasksContext()
  const [form, setForm] = useState(defaultForm)
  const disabled = loading || isSaving

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.text.trim() || disabled) return

    try {
      await addTask(form)
      setForm(defaultForm)
    } catch {
      // Error surfaced via TasksContext; keep form values for retry.
    }
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="todo-form-main">
        <input
          type="text"
          className="todo-input"
          placeholder="What needs to be done?"
          value={form.text}
          onChange={(e) => updateField('text', e.target.value)}
          disabled={disabled}
          aria-label="New task"
        />
        <button type="submit" className="btn btn-primary" disabled={disabled}>
          {isSaving ? 'Saving...' : 'Add'}
        </button>
      </div>

      <div className="todo-form-meta">
        <select
          className="todo-select"
          value={form.category}
          onChange={(e) => updateField('category', e.target.value)}
          disabled={disabled}
          aria-label="Category"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          className="todo-select"
          value={form.priority}
          onChange={(e) => updateField('priority', e.target.value)}
          disabled={disabled}
          aria-label="Priority"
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
          value={form.dueDate}
          onChange={(e) => updateField('dueDate', e.target.value)}
          disabled={disabled}
          aria-label="Due date"
        />
      </div>
    </form>
  )
}

export default TodoForm
