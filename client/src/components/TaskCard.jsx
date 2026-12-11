import { Calendar, Clock, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from './TaskBadges';

const formatDate = (isoDate) => {
  if (!isoDate) return null;
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export default function TaskCard({ task, onStatusChange, onDeleteClick }) {
  const dueDateFormatted = formatDate(task.dueDate);
  const isOverdue =
    task.dueDate &&
    task.status !== 'Completed' &&
    new Date(task.dueDate).setHours(23, 59, 59, 999) < Date.now();

  return (
    <article className="task-item">
      <div className="task-main">
        <div className="task-title-row">
          <h3
            className={`task-title ${
              task.status === 'Completed' ? 'completed' : ''
            }`}
          >
            {task.title}
          </h3>
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          {dueDateFormatted && (
            <span className={`task-meta-item ${isOverdue ? 'overdue' : ''}`}>
              <Calendar size={14} />
              <span>
                Due {dueDateFormatted}
                {isOverdue ? ' (Overdue)' : ''}
              </span>
            </span>
          )}
          <span className="task-meta-item">
            <Clock size={14} />
            <span>Created {formatDate(task.createdAt)}</span>
          </span>
        </div>
      </div>

      <div className="task-actions">
        <select
          className="status-select"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          aria-label={`Change status for ${task.title}`}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <Link
          to={`/tasks/${task._id}/edit`}
          className="btn btn-secondary btn-sm"
          title="Edit task"
        >
          <Pencil size={14} />
          <span>Edit</span>
        </Link>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onDeleteClick(task)}
          title="Delete task"
          aria-label={`Delete ${task.title}`}
        >
          <Trash2 size={15} color="#ef4444" />
        </button>
      </div>
    </article>
  );
}
