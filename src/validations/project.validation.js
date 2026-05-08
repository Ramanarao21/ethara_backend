import { body, param } from 'express-validator';

export const createProjectValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Project name is required')
    .isLength({ min: 3 })
    .withMessage('Project name must be at least 3 characters long'),
  
  body('description')
    .optional()
    .trim()
];

export const projectIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid project ID')
];

export const addMemberValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid project ID'),
  
  body('userId')
    .notEmpty()
    .withMessage('User ID is required')
    .isMongoId()
    .withMessage('Invalid user ID'),
  
  body('role')
    .optional()
    .isIn(['ADMIN', 'MEMBER'])
    .withMessage('Role must be either ADMIN or MEMBER')
];
