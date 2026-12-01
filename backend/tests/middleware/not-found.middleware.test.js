
import {
    describe,
    test,
    expect,
    jest
} from '@jest/globals';

import notFoundMiddleware from '../../middleware/not-found.middleware.js';
import AppError from '../../utils/AppError.js';

describe('Not Found Middleware Unit Tests', () => {

    test('should create a 404 error for an unknown route', () => {
        const req = {
            originalUrl: '/api/unknown'
        };

        const next = jest.fn();

        notFoundMiddleware(req, {}, next);

        expect(next).toHaveBeenCalledTimes(1);

        const error = next.mock.calls[0][0];

        expect(error).toBeInstanceOf(AppError);
        expect(error.message).toBe(
            'Route not found: /api/unknown'
        );
        expect(error.statusCode).toBe(404);
    });

    test('should create an operational error', () => {
        const req = {
            originalUrl: '/api/missing'
        };

        const next = jest.fn();

        notFoundMiddleware(req, {}, next);

        const error = next.mock.calls[0][0];

        expect(error.isOperational).toBe(true);
        expect(error.status).toBe('fail');
    });

});
