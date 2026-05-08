import mongoose from 'mongoose';

const projectMemberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  role: {
    type: String,
    enum: ['ADMIN', 'MEMBER'],
    default: 'MEMBER'
  }
}, {
  timestamps: true
});

// Compound index to ensure unique user-project combinations
projectMemberSchema.index({ userId: 1, projectId: 1 }, { unique: true });

// Index for faster queries
projectMemberSchema.index({ projectId: 1 });
projectMemberSchema.index({ userId: 1 });

const ProjectMember = mongoose.model('ProjectMember', projectMemberSchema);

export default ProjectMember;
