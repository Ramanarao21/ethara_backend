import Task from '../models/Task.js';
import Project from '../models/Project.js';
import ProjectMember from '../models/ProjectMember.js';
import { TASK_STATUS } from '../utils/constants.js';

/**
 * Get dashboard statistics for user
 * @param {string} userId - User ID
 * @param {Array} projectIds - Array of project IDs user has access to
 * @returns {Promise<Object>} Dashboard statistics
 */
export const getDashboardStats = async (userId, projectIds) => {
  // Total projects
  const totalProjects = projectIds.length;

  // Total tasks
  const totalTasks = await Task.countDocuments({
    projectId: { $in: projectIds }
  });

  // Tasks by status
  const tasksByStatus = await Task.aggregate([
    { $match: { projectId: { $in: projectIds } } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const statusCounts = {
    [TASK_STATUS.TODO]: 0,
    [TASK_STATUS.IN_PROGRESS]: 0,
    [TASK_STATUS.COMPLETED]: 0
  };

  tasksByStatus.forEach(item => {
    statusCounts[item._id] = item.count;
  });

  // Overdue tasks
  const overdueTasks = await Task.countDocuments({
    projectId: { $in: projectIds },
    dueDate: { $lt: new Date() },
    status: { $ne: TASK_STATUS.COMPLETED }
  });

  // Tasks assigned to user
  const myTasks = await Task.countDocuments({
    assignedTo: userId,
    projectId: { $in: projectIds }
  });

  // Recent tasks (last 5)
  const recentTasks = await Task.find({
    projectId: { $in: projectIds }
  })
    .populate('projectId', 'name')
    .populate('assignedTo', 'name email avatar')
    .sort({ createdAt: -1 })
    .limit(5);

  return {
    totalProjects,
    totalTasks,
    todoTasks: statusCounts[TASK_STATUS.TODO],
    inProgressTasks: statusCounts[TASK_STATUS.IN_PROGRESS],
    completedTasks: statusCounts[TASK_STATUS.COMPLETED],
    overdueTasks,
    myTasks,
    recentTasks
  };
};

/**
 * Get project-wise task distribution
 * @param {Array} projectIds - Array of project IDs
 * @returns {Promise<Array>} Project-wise task counts
 */
export const getProjectTaskDistribution = async (projectIds) => {
  return await Task.aggregate([
    { $match: { projectId: { $in: projectIds } } },
    {
      $group: {
        _id: '$projectId',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
        }
      }
    },
    {
      $lookup: {
        from: 'projects',
        localField: '_id',
        foreignField: '_id',
        as: 'project'
      }
    },
    { $unwind: '$project' },
    {
      $project: {
        projectName: '$project.name',
        totalTasks: 1,
        completedTasks: 1,
        completionRate: {
          $cond: [
            { $eq: ['$totalTasks', 0] },
            0,
            { $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100] }
          ]
        }
      }
    }
  ]);
};
