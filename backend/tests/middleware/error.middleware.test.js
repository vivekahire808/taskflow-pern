
import {
    describe,
    test,
    expect,
    beforeEach,
    jest
} from '@jest/globals';

import errorMiddleware from '../../middleware/error.middleware.js';

describe('Error Middleware Unit Tests', () => {
    let err;
    let req;
    let res;
    let next;

    beforeEach(() => {
        err = new Error('Something went wrong');

        req = {};

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        next = jest.fn();
    });

    test('should return the provided status code', () => {
        err.statusCode = 400;

        errorMiddleware(err, req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test('should use 500 when no status code is provided', () => {
        errorMiddleware(err, req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    test('should return the provided error status', () => {
        err.statusCode = 400;
        err.status = 'fail';

        errorMiddleware(err, req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 'fail'
            })
        );
    });

    test('should default status to error', () => {
        errorMiddleware(err, req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                status: 'error'
            })
        );
    });

    test('should return the message for operational errors', () => {
        err.isOperational = true;

        errorMiddleware(err, req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Something went wrong'
            })
        );
    });

    test('should hide unexpected error messages', () => {
        err.isOperational = false;

        errorMiddleware(err, req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Internal server error'
            })
        );
    });

    test('should include stack trace outside production', () => {
        const originalEnv = process.env.NODE_ENV;

        try {
            process.env.NODE_ENV = 'development';

            errorMiddleware(err, req, res, next);

            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    stack: err.stack
                })
            );
        } finally {
            process.env.NODE_ENV = originalEnv;
        }
    });

    test('should not include stack trace in production', () => {
        const originalEnv = process.env.NODE_ENV;

        try {
            process.env.NODE_ENV = 'production';

            errorMiddleware(err, req, res, next);

            const response = res.json.mock.calls[0][0];

            expect(response).not.toHaveProperty('stack');
        } finally {
            process.env.NODE_ENV = originalEnv;
        }
    });

    test('should return 413 when request body is too large', () => {
        const largeBodyError = {
            type: 'entity.too.large',
            message: 'Payload too large',
            stack: 'Test stack'
        };

        errorMiddleware(largeBodyError, req, res, next);

        expect(res.status).toHaveBeenCalledWith(413);

        expect(res.json).toHaveBeenCalledWith({
            status: 'fail',
            message: 'Request body is too large. Maximum allowed size is 10 KB.',
            stack: 'Test stack'
        });
    });

    test('should return 413 without stack in production', () => {
        const originalEnv = process.env.NODE_ENV;

        try {
            process.env.NODE_ENV = 'production';

            const largeBodyError = {
                type: 'entity.too.large',
                stack: 'Sensitive stack'
            };

            errorMiddleware(largeBodyError, req, res, next);

            expect(res.status).toHaveBeenCalledWith(413);

            expect(res.json).toHaveBeenCalledWith({
                status: 'fail',
                message: 'Request body is too large. Maximum allowed size is 10 KB.'
            });
        } finally {
            process.env.NODE_ENV = originalEnv;
        }
    });

    test('should hide internal error details in production', () => {
        const originalEnv = process.env.NODE_ENV;

        try {
            process.env.NODE_ENV = 'production';

            const internalError = new Error(
                'Database password authentication failed'
            );

            errorMiddleware(internalError, req, res, next);

            expect(res.status).toHaveBeenCalledWith(500);

            expect(res.json).toHaveBeenCalledWith({
                status: 'error',
                message: 'Internal server error'
            });
        } finally {
            process.env.NODE_ENV = originalEnv;
        }
    });
});
