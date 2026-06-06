import { CATEGORIES, STATUS_FILTERS } from '../constants/taskOptions'
import { useTaskFiltersContext } from '../context/TaskFiltersContext'

function TaskToolbar() {
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
  } = useTaskFiltersContext()

  return (
    <div className="task-toolbar">
      <input
        type="search"
        className="todo-input todo-input--search"
        placeholder="Search tasks..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        aria-label="Search tasks"
      />

      <div className="filter-group" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={`btn btn-small ${statusFilter === value ? 'btn-active' : 'btn-ghost'}`}
            onClick={() => setStatusFilter(value)}
            aria-pressed={statusFilter === value}
          >
            {label}
          </button>
        ))}
      </div>

      <select
        className="todo-select"
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="all">All categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </div>
  )
}

export default TaskToolbar
