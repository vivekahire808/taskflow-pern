
import {
    describe,
    test,
    expect,
    jest
} from '@jest/globals';

import {
    validateRegister,
    validateLogin
} from '../../validators/auth.validator.js';

import {
    validateTaskId,
    validateCreateTask,
    validateUpdateTask
} from '../../validators/task.validator.js';

// Helper to execute an Express validation chain.
const runValidators = async (validators, body, params = {}) => {
    const req = {
        body,
        params
    };

    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
    };

    const next = jest.fn();

    for (const middleware of validators) {
        if (typeof middleware.run === 'function') {
            await middleware.run(req);
        } else {
            middleware(req, res, next);
        }
    }

    return { req, res, next };
};

describe('Authentication Validators', () => {

    describe('validateRegister', () => {

        test('should accept valid registration data', async () => {
            const { req, next, res } = await runValidators(
                validateRegister,
                {
                    name: 'Test User',
                    email: 'TEST@EXAMPLE.COM',
                    password: 'password123'
                }
            );

            expect(next).toHaveBeenCalledTimes(1);
            expect(res.status).not.toHaveBeenCalled();
            expect(req.body.email).toBe('test@example.com');
        });

        test('should reject an empty name', async () => {
            const { res, next } = await runValidators(
                validateRegister,
                {
                    name: '   ',
                    email: 'test@example.com',
                    password: 'password123'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalled();
            expect(next).not.toHaveBeenCalled();
        });

        test('should reject a name longer than 100 characters', async () => {
            const { res } = await runValidators(
                validateRegister,
                {
                    name: 'A'.repeat(101),
                    email: 'test@example.com',
                    password: 'password123'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject an empty email', async () => {
            const { res } = await runValidators(
                validateRegister,
                {
                    name: 'Test User',
                    email: '',
                    password: 'password123'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject an invalid email', async () => {
            const { res } = await runValidators(
                validateRegister,
                {
                    name: 'Test User',
                    email: 'invalid-email',
                    password: 'password123'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a password shorter than 8 characters', async () => {
            const { res } = await runValidators(
                validateRegister,
                {
                    name: 'Test User',
                    email: 'test@example.com',
                    password: '1234567'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a missing password', async () => {
            const { res } = await runValidators(
                validateRegister,
                {
                    name: 'Test User',
                    email: 'test@example.com'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('validateLogin', () => {

        test('should accept valid login data', async () => {
            const { next, res } = await runValidators(
                validateLogin,
                {
                    email: 'test@example.com',
                    password: 'password123'
                }
            );

            expect(next).toHaveBeenCalledTimes(1);
            expect(res.status).not.toHaveBeenCalled();
        });

        test('should reject an invalid email', async () => {
            const { res } = await runValidators(
                validateLogin,
                {
                    email: 'wrong-email',
                    password: 'password123'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a missing password', async () => {
            const { res } = await runValidators(
                validateLogin,
                {
                    email: 'test@example.com'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });
});

describe('Task Validators', () => {

    describe('validateTaskId', () => {

        test('should accept a positive integer task ID', async () => {
            const { next, res } = await runValidators(
                validateTaskId,
                {},
                { id: '10' }
            );

            expect(next).toHaveBeenCalledTimes(1);
            expect(res.status).not.toHaveBeenCalled();
        });

        test('should reject a non-numeric task ID', async () => {
            const { res } = await runValidators(
                validateTaskId,
                {},
                { id: 'abc' }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a zero task ID', async () => {
            const { res } = await runValidators(
                validateTaskId,
                {},
                { id: '0' }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('validateCreateTask', () => {

        test('should accept valid task data', async () => {
            const { next, res } = await runValidators(
                validateCreateTask,
                {
                    title: 'Learn PostgreSQL',
                    description: 'Practice SQL queries'
                }
            );

            expect(next).toHaveBeenCalledTimes(1);
            expect(res.status).not.toHaveBeenCalled();
        });

        test('should accept a task without description', async () => {
            const { next } = await runValidators(
                validateCreateTask,
                {
                    title: 'Learn Express'
                }
            );

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should reject an empty task title', async () => {
            const { res } = await runValidators(
                validateCreateTask,
                {
                    title: '   '
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a title longer than 200 characters', async () => {
            const { res } = await runValidators(
                validateCreateTask,
                {
                    title: 'A'.repeat(201)
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a non-string description', async () => {
            const { res } = await runValidators(
                validateCreateTask,
                {
                    title: 'Learn Express',
                    description: 123
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('validateUpdateTask', () => {

        test('should accept a valid title update', async () => {
            const { next, res } = await runValidators(
                validateUpdateTask,
                {
                    title: 'Updated title'
                }
            );

            expect(next).toHaveBeenCalledTimes(1);
            expect(res.status).not.toHaveBeenCalled();
        });

        test('should accept a valid status update', async () => {
            const { next } = await runValidators(
                validateUpdateTask,
                {
                    status: 'completed'
                }
            );

            expect(next).toHaveBeenCalledTimes(1);
        });

        test('should reject an empty update body', async () => {
            const { res } = await runValidators(
                validateUpdateTask,
                {}
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject an array as update body', async () => {
            const { res } = await runValidators(
                validateUpdateTask,
                ['unexpected']
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject unsupported update fields', async () => {
            const { res } = await runValidators(
                validateUpdateTask,
                {
                    userId: 10
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject an empty updated title', async () => {
            const { res } = await runValidators(
                validateUpdateTask,
                {
                    title: '   '
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject an invalid task status', async () => {
            const { res } = await runValidators(
                validateUpdateTask,
                {
                    status: 'unknown'
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });

        test('should reject a non-string updated description', async () => {
            const { res } = await runValidators(
                validateUpdateTask,
                {
                    description: 123
                }
            );

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });
});
