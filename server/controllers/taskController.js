import mongoose from 'mongoose';
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid task ID format');
  }
};

const parseDueDate = (value) => {
  if (typeof value !== 'string') return null;

  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/
  );
  if (!match) return null;

  const [, year, month, day] = match;
  const calendarDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    calendarDate.getUTCFullYear() !== Number(year) ||
    calendarDate.getUTCMonth() !== Number(month) - 1 ||
    calendarDate.getUTCDate() !== Number(day)
  ) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const findOwnedTask = async (taskId, userId) => {
  ensureValidObjectId(taskId);
  const task = await Task.findById(taskId);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (task.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'You do not have permission to access this task');
  }

  return task;
};

/**
 * @desc    Create a new task for the authenticated user
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = asyncHandler(async (req, res, next) => {
  const { title, description, priority, status, dueDate } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim().length < 2) {
    return next(new ApiError(400, 'Task title must be at least 2 characters long'));
  }

  if (description !== undefined && typeof description !== 'string') {
    return next(new ApiError(400, 'Description must be a valid string'));
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    return next(
      new ApiError(400, `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`)
    );
  }

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    return next(
      new ApiError(400, `Status must be one of: ${TASK_STATUSES.join(', ')}`)
    );
  }

  let parsedDueDate = null;
  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    const candidate = parseDueDate(dueDate);
    if (!candidate) {
      return next(new ApiError(400, 'Due date must be a valid date'));
    }
    parsedDueDate = candidate.toISOString();
  }

  const task = await Task.create({
    userId: req.user._id,
    title: title.trim(),
    description: description ? description.trim() : '',
    priority: priority || 'Medium',
    status: status || 'Pending',
    dueDate: parsedDueDate,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task },
  });
});

/**
 * @desc    Get all tasks for the authenticated user with search, filters, and sorting
 * @route   GET /api/tasks
 * @access  Private
 */
export const getTasks = asyncHandler(async (req, res, next) => {
  const { search, status, priority, sortBy = 'createdAt', order = 'desc' } = req.query;

  const query = { userId: req.user._id };

  if (search && typeof search === 'string' && search.trim()) {
    query.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (status && status !== 'All') {
    if (!TASK_STATUSES.includes(status)) {
      return next(new ApiError(400, 'Invalid status filter value'));
    }
    query.status = status;
  }

  if (priority && priority !== 'All') {
    if (!TASK_PRIORITIES.includes(priority)) {
      return next(new ApiError(400, 'Invalid priority filter value'));
    }
    query.priority = priority;
  }

  const allowedSortFields = ['createdAt', 'dueDate'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const sortOptions = { [sortField]: sortDirection };
  if (sortField !== 'createdAt') {
    sortOptions.createdAt = -1;
  }

  const tasks = await Task.find(query).sort(sortOptions);

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: { tasks },
  });
});

/**
 * @desc    Get dashboard statistics aggregated from the user's tasks
 * @route   GET /api/tasks/stats
 * @access  Private
 */
export const getTaskStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [statusCounts, priorityCounts, recentTasks] = await Promise.all([
    Task.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { userId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.find({ userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  const statusMap = {
    Pending: 0,
    'In Progress': 0,
    Completed: 0,
  };
  for (const entry of statusCounts) {
    if (entry._id in statusMap) {
      statusMap[entry._id] = entry.count;
    }
  }

  const priorityOverview = {
    Low: 0,
    Medium: 0,
    High: 0,
  };
  for (const entry of priorityCounts) {
    if (entry._id in priorityOverview) {
      priorityOverview[entry._id] = entry.count;
    }
  }

  const pendingTasks = statusMap.Pending;
  const inProgressTasks = statusMap['In Progress'];
  const completedTasks = statusMap.Completed;
  const totalTasks = pendingTasks + inProgressTasks + completedTasks;
  const completionPercentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        completionPercentage,
        priorityOverview,
        recentTasks,
      },
    },
  });
});

/**
 * @desc    Get a single task by ID
 * @route   GET /api/tasks/:id
 * @access  Private
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    data: { task },
  });
});

/**
 * @desc    Update an existing task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = asyncHandler(async (req, res, next) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const { title, description, priority, status, dueDate } = req.body || {};

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 2) {
      return next(new ApiError(400, 'Task title must be at least 2 characters long'));
    }
    task.title = title.trim();
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      return next(new ApiError(400, 'Description must be a valid string'));
    }
    task.description = description.trim();
  }

  if (priority !== undefined) {
    if (!TASK_PRIORITIES.includes(priority)) {
      return next(
        new ApiError(400, `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`)
      );
    }
    task.priority = priority;
  }

  if (status !== undefined) {
    if (!TASK_STATUSES.includes(status)) {
      return next(
        new ApiError(400, `Status must be one of: ${TASK_STATUSES.join(', ')}`)
      );
    }
    task.status = status;
  }

  if (dueDate !== undefined) {
    if (dueDate === null || dueDate === '') {
      task.dueDate = null;
    } else {
      const candidate = parseDueDate(dueDate);
      if (!candidate) {
        return next(new ApiError(400, 'Invalid due date format'));
      }
      task.dueDate = candidate.toISOString();
    }
  }

  const updatedTask = await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task: updatedTask },
  });
});

/**
 * @desc    Delete a task by ID
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});
