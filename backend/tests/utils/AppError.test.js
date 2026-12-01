import { describe, test, expect } from '@jest/globals';
import AppError from '../../utils/AppError.js';

describe('AppError', () => {

    test('should create an error with the correct message', () => {
        const error = new AppError('User not found', 404);

        expect(error.message).toBe('User not found');
    });

    test('should store the correct status code', () => {
        const error = new AppError('User not found', 404);

        expect(error.statusCode).toBe(404);
    });

    test('should set status to fail for 4xx errors', () => {
        const error = new AppError('Invalid request', 400);

        expect(error.status).toBe('fail');
    });

    test('should set status to error for 5xx errors', () => {
        const error = new AppError('Server error', 500);

        expect(error.status).toBe('error');
    });

    test('should mark operational errors as true', () => {
        const error = new AppError('Task not found', 404);

        expect(error.isOperational).toBe(true);
    });

});