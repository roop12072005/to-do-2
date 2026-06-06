import ThemeToggle from '../../theme/components/ThemeToggle'
import { TaskFiltersProvider } from '../context/TaskFiltersContext'
import { useTasksContext } from '../context/TasksContext'
import { useTaskFiltersContext } from '../context/TaskFiltersContext'
import TaskToolbar from './TaskToolbar'
import TodoForm from './TodoForm'
import TodoList from './TodoList'

function TaskSubtitle() {
  const { tasks, loading, activeCount } = useTasksContext()
  const { filteredTasks, filtersActive } = useTaskFiltersContext()

  if (loading) return 'Loading from server...'
  if (tasks.length === 0) return 'Add your first task below'
  if (filtersActive) {
    return `${filteredTasks.length} shown · ${activeCount} active · ${tasks.length} total`
  }
  return `${activeCount} active · ${tasks.length} total`
}

function TaskPageContent() {
  const { tasks, loading, error, loadTasks } = useTasksContext()

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-row">
          <h1>Tasks</h1>
          <ThemeToggle />
        </div>
        <p className="app-subtitle">
          <TaskSubtitle />
        </p>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-small" onClick={loadTasks}>
            Retry
          </button>
        </div>
      )}

      <TodoForm />

      {!loading && tasks.length > 0 && <TaskToolbar />}

      {loading ? (
        <p className="todo-loading" role="status">
          Loading tasks...
        </p>
      ) : (
        <TodoList />
      )}
    </div>
  )
}

function TaskPage() {
  const { tasks } = useTasksContext()

  return (
    <TaskFiltersProvider tasks={tasks}>
      <TaskPageContent />
    </TaskFiltersProvider>
  )
}

export default TaskPage
