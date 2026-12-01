
import express from 'express';

import authenticate from '../middleware/auth.middleware.js';

import {
    createTaskController,
    getTasksController,
    getTaskController,
    updateTaskController,
    deleteTaskController
} from '../controllers/task.controller.js';

import {
    validateTaskId,
    validateCreateTask,
    validateUpdateTask
} from '../validators/task.validator.js';

const router = express.Router();

// All task routes require authentication.
router.use(authenticate);

// Create a task
router.post(
    '/',
    validateCreateTask,
    createTaskController
);

// Get all tasks belonging to the logged-in user
router.get('/', getTasksController);

// Get one task
router.get(
    '/:id',
    validateTaskId,
    getTaskController
);

// Partially update a task
router.patch(
    '/:id',
    validateTaskId,
    validateUpdateTask,
    updateTaskController
);

// Delete a task
router.delete(
    '/:id',
    validateTaskId,
    deleteTaskController
);

export default router;
