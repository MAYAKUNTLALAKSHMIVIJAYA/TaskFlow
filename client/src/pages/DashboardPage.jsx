import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchTaskStats } from '../services/taskService';
import { extractErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { PriorityBadge, StatusBadge } from '../components/TaskBadges';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchTaskStats();
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading dashboard metrics..." />;
  }

  if (error) {
    return (
      <div className="alert alert-error" role="alert">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  const total = stats?.totalTasks ?? 0;
  const completionPercentage = total === 0 ? 0 : stats?.completionPercentage ?? 0;
  const priorityOverview = stats?.priorityOverview || { Low: 0, Medium: 0, High: 0 };
  const recentTasks = stats?.recentTasks || [];

  const getPriorityWidth = (count) => {
    if (!total) return '0%';
    return `${Math.round((count / total) * 100)}%`;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="page-subtitle">
            Here is a live summary of your tasks and productivity metrics.
          </p>
        </div>

        <Link to="/tasks/new" className="btn btn-primary">
          <Plus size={16} />
          <span>New Task</span>
        </Link>
      </div>

      <section className="stats-grid" aria-label="Task summary statistics">
        <StatCard
          label="Total Tasks"
          value={total}
          icon={Layers}
          iconBg="var(--accent-soft)"
          iconColor="var(--accent-text)"
        />
        <StatCard
          label="Pending"
          value={stats?.pendingTasks ?? 0}
          icon={Clock}
          iconBg="var(--warning-soft)"
          iconColor="var(--warning-text)"
        />
        <StatCard
          label="In Progress"
          value={stats?.inProgressTasks ?? 0}
          icon={Loader2}
          iconBg="var(--info-soft)"
          iconColor="var(--info-text)"
        />
        <StatCard
          label="Completed"
          value={stats?.completedTasks ?? 0}
          icon={CheckCircle2}
          iconBg="var(--success-soft)"
          iconColor="var(--success-text)"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Completion &amp; Priority Overview</h2>
            <span className="badge badge-completed">
              {completionPercentage}% Complete
            </span>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.86rem',
                marginBottom: '8px',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Overall Progress</span>
              <strong>{completionPercentage}%</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    completionPercentage
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="priority-bars">
            {[
              { label: 'High Priority', count: priorityOverview.High, color: '#ef4444' },
              {
                label: 'Medium Priority',
                count: priorityOverview.Medium,
                color: '#f59e0b',
              },
              { label: 'Low Priority', count: priorityOverview.Low, color: '#64748b' },
            ].map((item) => (
              <div key={item.label} className="priority-bar-row">
                <div className="priority-bar-meta">
                  <span>{item.label}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{item.count} tasks</span>
                </div>
                <div className="progress-track">
                  <div
                    style={{
                      width: getPriorityWidth(item.count),
                      height: '100%',
                      backgroundColor: item.color,
                      borderRadius: '999px',
                      transition: 'width 0.35s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Tasks</h2>
            <Link
              to="/tasks"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--accent)' }}
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <EmptyState
              title="No tasks yet"
              description="Create your first task to start tracking progress on your dashboard."
              action={
                <Link to="/tasks/new" className="btn btn-primary btn-sm">
                  <Plus size={14} />
                  <span>Create Task</span>
                </Link>
              }
            />
          ) : (
            <div className="tasks-list">
              {recentTasks.map((task) => (
                <Link
                  key={task._id}
                  to={`/tasks/${task._id}/edit`}
                  className="task-item"
                  style={{ padding: '12px 14px' }}
                >
                  <div className="task-main">
                    <div className="task-title-row">
                      <span
                        className={`task-title ${
                          task.status === 'Completed' ? 'completed' : ''
                        }`}
                        style={{ fontSize: '0.94rem' }}
                      >
                        {task.title}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
