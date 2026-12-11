import { RotateCcw, Search } from 'lucide-react';

export default function TaskFilters({ filters, onFilterChange, onClear }) {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.sortBy !== 'createdAt' ||
    filters.order !== 'desc';

  return (
    <div className="filters-bar">
      <div className="search-input-wrap">
        <Search size={16} />
        <input
          type="text"
          className="form-control"
          placeholder="Search tasks by title..."
          value={filters.search}
          onChange={(e) => onFilterChange('search', e.target.value)}
          aria-label="Search tasks by title"
        />
      </div>

      <select
        className="form-control"
        value={filters.status}
        onChange={(e) => onFilterChange('status', e.target.value)}
        aria-label="Filter by status"
      >
        <option value="All">All Statuses</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <select
        className="form-control"
        value={filters.priority}
        onChange={(e) => onFilterChange('priority', e.target.value)}
        aria-label="Filter by priority"
      >
        <option value="All">All Priorities</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <select
        className="form-control"
        value={`${filters.sortBy}:${filters.order}`}
        onChange={(e) => {
          const [sortBy, order] = e.target.value.split(':');
          onFilterChange('sortBy', sortBy);
          onFilterChange('order', order);
        }}
        aria-label="Sort tasks"
      >
        <option value="createdAt:desc">Newest First</option>
        <option value="createdAt:asc">Oldest First</option>
        <option value="dueDate:asc">Due Date (Soonest)</option>
        <option value="dueDate:desc">Due Date (Latest)</option>
      </select>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={onClear}
        disabled={!hasActiveFilters}
      >
        <RotateCcw size={15} />
        <span>Clear</span>
      </button>
    </div>
  );
}
