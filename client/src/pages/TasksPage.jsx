import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Plus } from 'lucide-react';
import useTasks from '../hooks/useTasks';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';
import TaskFilters from '../components/TaskFilters';
import TaskCard from '../components/TaskCard';
import ConfirmModal from '../components/ConfirmModal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function TasksPage() {
  const {
    tasks,
    filters,
    loading,
    error,
    updateFilter,
    clearFilters,
    updateTaskStatus,
    removeTask,
  } = useTasks();
  const { showToast } = useToast();

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      showToast(`Task marked as ${newStatus}`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update task status'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await removeTask(taskToDelete._id);
      showToast('Task deleted successfully', 'success');
      setTaskToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete task'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">All Tasks</h1>
          <p className="page-subtitle">
            Search, filter, prioritize, and update your workspace tasks.
          </p>
        </div>

        <Link to="/tasks/new" className="btn btn-primary">
          <Plus size={16} />
          <span>Create Task</span>
        </Link>
      </div>

      <TaskFilters
        filters={filters}
        onFilterChange={updateFilter}
        onClear={clearFilters}
      />

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loader label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description="Try adjusting your search or filter criteria, or create a new task."
          action={
            <Link to="/tasks/new" className="btn btn-primary">
              <Plus size={16} />
              <span>Create Task</span>
            </Link>
          }
        />
      ) : (
        <div className="tasks-list">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onStatusChange={handleStatusChange}
              onDeleteClick={setTaskToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
