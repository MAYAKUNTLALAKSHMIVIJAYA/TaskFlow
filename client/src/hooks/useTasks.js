import { useCallback, useEffect, useState } from 'react';
import {
  deleteTask as deleteTaskApi,
  fetchTasks as fetchTasksApi,
  updateTask as updateTaskApi,
} from '../services/taskService';
import { extractErrorMessage } from '../services/api';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  sortBy: 'createdAt',
  order: 'desc',
};

export default function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTasksApi({
        search: filters.search,
        status: filters.status,
        priority: filters.priority,
        sortBy: filters.sortBy,
        order: filters.order,
      });
      setTasks(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, [filters.search, filters.status, filters.priority, filters.sortBy, filters.order]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const updateFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    const previousTasks = tasks;
    setTasks((prev) =>
      prev.map((task) =>
        task._id === taskId ? { ...task, status: newStatus } : task
      )
    );
    try {
      const updatedTask = await updateTaskApi(taskId, { status: newStatus });
      // The server owns filtering and sorting. Reload so a changed task leaves
      // the current result set when it no longer matches the active filters.
      await loadTasks();
      return updatedTask;
    } catch (err) {
      setTasks(previousTasks);
      throw err;
    }
  };

  const removeTask = async (taskId) => {
    await deleteTaskApi(taskId);
    setTasks((prev) => prev.filter((task) => task._id !== taskId));
  };

  return {
    tasks,
    filters,
    loading,
    error,
    updateFilter,
    clearFilters,
    reloadTasks: loadTasks,
    updateTaskStatus,
    removeTask,
  };
}
