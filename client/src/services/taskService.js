import api from './api';

export const fetchTasks = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data.data.tasks;
};

export const fetchTaskById = async (id) => {
  const { data } = await api.get(`/tasks/${id}`);
  return data.data.task;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data.data.task;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.data.task;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

export const fetchTaskStats = async () => {
  const { data } = await api.get('/tasks/stats');
  return data.data.stats;
};
