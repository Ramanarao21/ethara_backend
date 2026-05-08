import Project from '../models/Project.js';
import ProjectMember from '../models/ProjectMember.js';

/**
 * Create new project
 * @param {object} projectData - Project data
 * @returns {Promise<Project>} Created project
 */
export const createProject = async (projectData) => {
  return await Project.create(projectData);
};

/**
 * Get all projects where user is creator or member
 * Includes member count for each project
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of projects with memberCount
 */
export const getUserProjects = async (userId) => {
  // Get all project IDs where user is a member
  const memberships = await ProjectMember.find({ userId }).select('projectId');
  const projectIds = memberships.map(m => m.projectId);

  // Use aggregation to get projects + member count in one query
  const projects = await Project.aggregate([
    {
      $match: {
        $or: [
          { createdBy: userId },
          { _id: { $in: projectIds } }
        ]
      }
    },
    {
      // Join with projectmembers collection
      $lookup: {
        from: 'projectmembers',
        localField: '_id',
        foreignField: 'projectId',
        as: 'membersList'
      }
    },
    {
      // Add memberCount field from the joined array length
      $addFields: {
        members: { $size: '$membersList' }
      }
    },
    {
      // Remove the full membersList array, we only need the count
      $project: {
        membersList: 0
      }
    },
    {
      $sort: { createdAt: -1 }
    }
  ]);

  // Populate createdBy manually after aggregation
  await Project.populate(projects, { path: 'createdBy', select: 'name email' });

  return projects;
};

/**
 * Get project by ID with creator details
 * @param {string} projectId - Project ID
 * @returns {Promise<Project>} Project document
 */
export const getProjectById = async (projectId) => {
  return await Project.findById(projectId).populate('createdBy', 'name email');
};

/**
 * Delete project by ID
 * @param {string} projectId - Project ID
 * @returns {Promise<Project>} Deleted project
 */
export const deleteProject = async (projectId) => {
  return await Project.findByIdAndDelete(projectId);
};

/**
 * Add member to project
 * @param {object} memberData - Member data (userId, projectId, role)
 * @returns {Promise<ProjectMember>} Created membership
 */
export const addProjectMember = async (memberData) => {
  return await ProjectMember.create(memberData);
};

/**
 * Get project members
 * @param {string} projectId - Project ID
 * @returns {Promise<Array>} Array of project members
 */
export const getProjectMembers = async (projectId) => {
  return await ProjectMember.find({ projectId })
    .populate('userId', 'name email role');
};

/**
 * Get user's role in a project
 * @param {string} userId - User ID
 * @param {string} projectId - Project ID
 * @returns {Promise<ProjectMember>} Membership document
 */
export const getUserProjectRole = async (userId, projectId) => {
  return await ProjectMember.findOne({ userId, projectId });
};

/**
 * Check if user has access to project
 * @param {string} userId - User ID
 * @param {string} projectId - Project ID
 * @returns {Promise<boolean>} True if user has access
 */
export const hasProjectAccess = async (userId, projectId) => {
  const project = await Project.findById(projectId);
  if (!project) return false;

  // Check if user is creator
  if (project.createdBy.toString() === userId.toString()) {
    return true;
  }

  // Check if user is member
  const membership = await ProjectMember.findOne({ userId, projectId });
  return !!membership;
};

/**
 * Remove all members from project
 * @param {string} projectId - Project ID
 * @returns {Promise} Delete result
 */
export const removeAllProjectMembers = async (projectId) => {
  return await ProjectMember.deleteMany({ projectId });
};

/**
 * Remove project member by ID
 * @param {string} memberId - ProjectMember ID
 * @returns {Promise} Delete result
 */
export const removeProjectMember = async (memberId) => {
  return await ProjectMember.findByIdAndDelete(memberId);
};

/**
 * Update project member role
 * @param {string} memberId - ProjectMember ID
 * @param {string} role - New role
 * @returns {Promise<ProjectMember>} Updated member
 */
export const updateMemberRole = async (memberId, role) => {
  return await ProjectMember.findByIdAndUpdate(
    memberId,
    { role, updatedAt: Date.now() },
    { new: true, runValidators: true }
  ).populate('userId', 'name email role');
};
