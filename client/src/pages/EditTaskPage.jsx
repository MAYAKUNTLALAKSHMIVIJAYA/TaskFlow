import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { fetchTaskById, updateTask } from '../services/taskService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import TaskForm from '../components/TaskForm';
import Loader from '../components/Loader';

export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let active = true;

    const loadTask = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await fetchTaskById(id);
        if (active) setTask(data);
      } catch (err) {
        if (active) setLoadError(extractErrorMessage(err, 'Unable to load task'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTask();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await updateTask(id, payload);
      showToast('Task updated successfully!', 'success');
      navigate('/tasks');
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Failed to update task'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading task details..." />;
  }

  if (loadError) {
    return (
      <div className="card" style={{ maxWidth: '640px' }}>
        <div className="alert alert-error" role="alert" style={{ marginBottom: '16px' }}>
          <AlertCircle size={18} />
          <span>{loadError}</span>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate('/tasks')}
        >
          <ArrowLeft size={16} />
          <span>Return to Tasks</span>
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Task</h1>
          <p className="page-subtitle">Update task details, progress status, or due date.</p>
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
          initialValues={task}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          submitting={submitting}
          serverError={serverError}
          onCancel={() => navigate('/tasks')}
        />
      </div>
    </div>
  );
}
