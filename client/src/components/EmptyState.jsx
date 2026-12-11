import { ClipboardList } from 'lucide-react';

export default function EmptyState({
  title = 'No tasks found',
  description = 'Get started by creating a new task.',
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <ClipboardList size={24} />
      </div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-text">{description}</p>
      {action}
    </div>
  );
}
