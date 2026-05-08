import Task from '../models/Task.js';
import { TASK_STATUS } from '../utils/constants.js';

// Reusable populate strings
const ASSIGNED_TO_FIELDS = 'name email avatar';
const CREATED_BY_FIELDS = 'name email';
const PROJECT_FIELDS = 'name';

export const createTask = async (taskData) => {
  return await Task.create(taskData);
};

export const getTasksByProjects = async (projectIds) => {
  return await Task.find({ projectId: { $in: projectIds } })
    .populate('projectId', PROJECT_FIELDS)
    .populate('assignedTo', ASSIGNED_TO_FIELDS)
    .populate('createdBy', CREATED_BY_FIELDS)
    .sort({ createdAt: -1 });
};

export const getTasksByProjectId = async (projectId) => {
  return await Task.find({ projectId })
    .populate('projectId', PROJECT_FIELDS)
    .populate('assignedTo', ASSIGNED_TO_FIELDS)
    .populate('createdBy', CREATED_BY_FIELDS)
    .sort({ createdAt: -1 });
};

export const getTaskById = async (taskId) => {
  return await Task.findById(taskId)
    .populate('projectId', PROJECT_FIELDS)
    .populate('assignedTo', ASSIGNED_TO_FIELDS)
    .populate('createdBy', CREATED_BY_FIELDS);
};

export const updateTask = async (taskId, updateData) => {
  return await Task.findByIdAndUpdate(
    taskId,
    { ...updateData, updatedAt: Date.now() },
    { new: true, runValidators: true }
  )
    .populate('projectId', PROJECT_FIELDS)
    .populate('assignedTo', ASSIGNED_TO_FIELDS)
    .populate('createdBy', CREATED_BY_FIELDS);
};

export const deleteTask = async (taskId) => {
  return await Task.findByIdAndDelete(taskId);
};

export const getTasksAssignedToUser = async (userId) => {
  return await Task.find({ assignedTo: userId })
    .populate('projectId', PROJECT_FIELDS)
    .populate('assignedTo', ASSIGNED_TO_FIELDS)
    .populate('createdBy', CREATED_BY_FIELDS)
    .sort({ createdAt: -1 });
};

export const deleteTasksByProject = async (projectId) => {
  return await Task.deleteMany({ projectId });
};

export const countTasksByStatus = async (projectIds) => {
  const result = await Task.aggregate([
    { $match: { projectId: { $in: projectIds } } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const counts = {
    [TASK_STATUS.TODO]: 0,
    [TASK_STATUS.IN_PROGRESS]: 0,
    [TASK_STATUS.COMPLETED]: 0
  };

  result.forEach(item => {
    counts[item._id] = item.count;
  });

  return counts;
};

export const getOverdueTasks = async (projectIds) => {
  return await Task.find({
    projectId: { $in: projectIds },
    dueDate: { $lt: new Date() },
    status: { $ne: TASK_STATUS.COMPLETED }
  })
    .populate('projectId', PROJECT_FIELDS)
    .populate('assignedTo', ASSIGNED_TO_FIELDS)
    .sort({ dueDate: 1 });
};
