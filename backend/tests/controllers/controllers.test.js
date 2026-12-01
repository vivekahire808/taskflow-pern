
import {
    describe,
    test,
    expect,
    beforeEach,
    jest
} from '@jest/globals';

// Mock authentication dependencies.
const mockHash = jest.fn();
const mockCompare = jest.fn();
const mockSign = jest.fn();

// Mock user model.
const mockCreateUser = jest.fn();
const mockFindUserByEmail = jest.fn();

// Mock task model.
const mockCreateTask = jest.fn();
const mockFindTasksByUser = jest.fn();
const mockFindTaskById = jest.fn();
const mockUpdateTask = jest.fn();
const mockDeleteTask = jest.fn();

// Register mocks before importing controllers.
jest.unstable_mockModule('bcrypt', () => ({
    default: {
        hash: mockHash,
        compare: mockCompare
    }
}));

jest.unstable_mockModule('jsonwebtoken', () => ({
    default: {
        sign: mockSign
    }
}));

jest.unstable_mockModule('../../config/env.js', () => ({
    env: {
        jwtSecret: 'test-secret-for-taskflow-123456789',
        jwtExpiresIn: '15m'
    }
}));

jest.unstable_mockModule('../../models/user.model.js', () => ({
    createUser: mockCreateUser,
    findUserByEmail: mockFindUserByEmail
}));

jest.unstable_mockModule('../../models/task.model.js', () => ({
    createTask: mockCreateTask,
    findTasksByUser: mockFindTasksByUser,
    findTaskById: mockFindTaskById,
    updateTask: mockUpdateTask,
    deleteTask: mockDeleteTask
}));

// Import controllers after registering mocks.
const { registerController } = await import(
    '../../controllers/auth.controller.js'
);

const {
    getTaskController,
    updateTaskController,
    deleteTaskController
} = await import('../../controllers/task.controller.js');

describe('Auth Controller Unit Tests', () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            body: {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        next = jest.fn();

        mockFindUserByEmail.mockResolvedValue(null);
        mockHash.mockResolvedValue('hashed-password');
    });

    test('should handle PostgreSQL duplicate email error', async () => {
        mockCreateUser.mockRejectedValue({
            code: '23505'
        });

        await registerController(req, res, next);

        expect(mockFindUserByEmail).toHaveBeenCalledWith(
            'test@example.com'
        );

        expect(mockHash).toHaveBeenCalledWith(
            'password123',
            12
        );

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Email is already registered',
                statusCode: 409
            })
        );

        expect(res.status).not.toHaveBeenCalled();
    });

    test('should forward unexpected database errors', async () => {
        const databaseError = new Error(
            'Database connection failed'
        );

        mockCreateUser.mockRejectedValue(databaseError);

        await registerController(req, res, next);

        expect(next).toHaveBeenCalledWith(databaseError);
        expect(res.status).not.toHaveBeenCalled();
    });
});

describe('Task Controller Unit Tests', () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            user: {
                id: 10
            },
            params: {
                id: '100'
            },
            body: {
                title: 'Updated task'
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        next = jest.fn();
    });

    test('should return 404 when requested task does not exist', async () => {
        mockFindTaskById.mockResolvedValue(null);

        await getTaskController(req, res, next);

        expect(mockFindTaskById).toHaveBeenCalledWith(
            '100',
            10
        );

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Task not found',
                statusCode: 404
            })
        );

        expect(res.status).not.toHaveBeenCalled();
    });

    test('should return 404 when updating a nonexistent task', async () => {
        mockUpdateTask.mockResolvedValue(null);

        await updateTaskController(req, res, next);

        expect(mockUpdateTask).toHaveBeenCalledWith(
            '100',
            10,
            { title: 'Updated task' }
        );

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Task not found',
                statusCode: 404
            })
        );

        expect(res.status).not.toHaveBeenCalled();
    });

    test('should return 404 when deleting a nonexistent task', async () => {
        mockDeleteTask.mockResolvedValue(null);

        await deleteTaskController(req, res, next);

        expect(mockDeleteTask).toHaveBeenCalledWith(
            '100',
            10
        );

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Task not found',
                statusCode: 404
            })
        );

        expect(res.status).not.toHaveBeenCalled();
    });
});
