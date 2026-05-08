import { getDashboardStats, getProjectTaskDistribution } from '../queries/dashboard.query.js';
import { getUserProjects } from '../queries/project.query.js';

/**
 * Get dashboard statistics for user
 * @param {string} userId - User ID
 * @returns {Promise<object>} Dashboard data
 */
export const getUserDashboard = async (userId) => {
  // Get all projects user has access to
  const projects = await getUserProjects(userId);
  const projectIds = projects.map(p => p._id);

  // Get dashboard statistics
  const stats = await getDashboardStats(userId, projectIds);

  // Get project-wise task distribution
  const projectDistribution = await getProjectTaskDistribution(projectIds);

  return {
    ...stats,
    projectDistribution
  };
};
