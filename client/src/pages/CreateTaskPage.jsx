import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createTask } from '../services/taskService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import TaskForm from '../components/TaskForm';

export default function CreateTaskPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await createTask(payload);
      showToast('Task created successfully!', 'success');
      navigate('/tasks');
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Failed to create task'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create New Task</h1>
          <p className="page-subtitle">
            Define task details, priority level, status, and target due date.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
      </div>

      <div className="card" style={{ maxWidth: '760px' }}>
        <TaskForm
          onSubmit={handleSubmit}
          submitLabel="Create Task"
          submitting={submitting}
          serverError={serverError}
          onCancel={() => navigate('/tasks')}
        />
      </div>
    </div>
  );
}
