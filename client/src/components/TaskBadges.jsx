const PRIORITY_CLASS = {
  Low: 'badge-low',
  Medium: 'badge-medium',
  High: 'badge-high',
};

const STATUS_CLASS = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Completed: 'badge-completed',
};

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge ${PRIORITY_CLASS[priority] || 'badge-low'}`}>
      {priority} Priority
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_CLASS[status] || 'badge-pending'}`}>
      {status}
    </span>
  );
}
