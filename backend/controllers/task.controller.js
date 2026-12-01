
import {
    createTask,
    findTasksByUser,
    findTaskById,
    updateTask,
    deleteTask
} from '../models/task.model.js';

import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createTaskController = asyncHandler(
    async (req, res) => {
        const { title, description } = req.body;

        const task = await createTask({
            userId: req.user.id,
            title,
            description
        });

        res.status(201).json({
            status: 'success',
            message: 'Task created successfully',
            data: { task }
        });
    }
);

export const getTasksController = asyncHandler(
    async (req, res) => {
        const tasks = await findTasksByUser(req.user.id);

        res.status(200).json({
            status: 'success',
            results: tasks.length,
            data: { tasks }
        });
    }
);

export const getTaskController = asyncHandler(
    async (req, res) => {
        const task = await findTaskById(
            req.params.id,
            req.user.id
        );

        if (!task) {
            throw new AppError('Task not found', 404);
        }

        res.status(200).json({
            status: 'success',
            data: { task }
        });
    }
);


export const updateTaskController = asyncHandler(
    async (req, res) => {
        const task = await updateTask(
            req.params.id,
            req.user.id,
            req.body
        );

        if (!task) {
            throw new AppError('Task not found', 404);
        }

        res.status(200).json({
            status: 'success',
            message: 'Task updated successfully',
            data: { task }
        });
    }
);


export const deleteTaskController = asyncHandler(
    async (req, res) => {
        const task = await deleteTask(
            req.params.id,
            req.user.id
        );

        if (!task) {
            throw new AppError('Task not found', 404);
        }

        res.status(200).json({
            status: 'success',
            message: 'Task deleted successfully'
        });
    }
);
