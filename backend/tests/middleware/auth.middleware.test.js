
import {
    describe,
    test,
    expect,
    beforeEach,
    jest
} from '@jest/globals';

// Mock dependencies.
const mockVerify = jest.fn();
const mockFindUserById = jest.fn();

jest.unstable_mockModule('jsonwebtoken', () => ({
    default: {
        verify: mockVerify
    }
}));

jest.unstable_mockModule('../../config/env.js', () => ({
    env: {
        jwtSecret: 'test-secret-for-taskflow-123456789'
    }
}));

jest.unstable_mockModule('../../models/user.model.js', () => ({
    findUserById: mockFindUserById
}));

// Import middleware after registering mocks.
const { default: authenticate } = await import(
    '../../middleware/auth.middleware.js'
);

describe('Authentication Middleware Unit Tests', () => {

    let req;
    let res;
    let next;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            headers: {}
        };

        res = {};

        next = jest.fn();
    });


    test('should reject a missing authorization header', async () => {
        await authenticate(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Authentication required. Please provide a token.',
                statusCode: 401
            })
        );

        expect(mockVerify).not.toHaveBeenCalled();
    });


    test('should reject an authorization header without Bearer', async () => {
        req.headers.authorization = 'Basic abc123';

        await authenticate(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                statusCode: 401
            })
        );
    });


    test('should reject an empty Bearer token', async () => {
        req.headers.authorization = 'Bearer ';

        await authenticate(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Invalid authentication token',
                statusCode: 401
            })
        );

        expect(mockVerify).not.toHaveBeenCalled();
    });


    test('should reject an invalid JWT', async () => {
        req.headers.authorization = 'Bearer invalid-token';

        mockVerify.mockImplementation(() => {
            throw new Error('Invalid token');
        });

        await authenticate(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Invalid or expired authentication token',
                statusCode: 401
            })
        );
    });


    test('should reject an expired JWT', async () => {
        req.headers.authorization = 'Bearer expired-token';

        const expiredError = new Error('Token expired');
        expiredError.name = 'TokenExpiredError';

        mockVerify.mockImplementation(() => {
            throw expiredError;
        });

        await authenticate(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Invalid or expired authentication token',
                statusCode: 401
            })
        );
    });


    test('should reject an invalid user ID in JWT subject', async () => {
        req.headers.authorization = 'Bearer valid-token';

        mockVerify.mockReturnValue({
            sub: 'invalid-user-id'
        });

        await authenticate(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Invalid authentication token',
                statusCode: 401
            })
        );

        expect(mockFindUserById).not.toHaveBeenCalled();
    });


    test('should reject when the user no longer exists', async () => {
        req.headers.authorization = 'Bearer valid-token';

        mockVerify.mockReturnValue({
            sub: '10'
        });

        mockFindUserById.mockResolvedValue(null);

        await authenticate(req, res, next);

        expect(mockFindUserById).toHaveBeenCalledWith(10);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'The user associated with this token no longer exists',
                statusCode: 401
            })
        );
    });


test('should reject a zero user ID in JWT subject', async () => {
    req.headers.authorization = 'Bearer valid-token';

    mockVerify.mockReturnValue({
        sub: '0'
    });

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
            statusCode: 401
        })
    );

    expect(mockFindUserById).not.toHaveBeenCalled();
});


test('should reject a negative user ID in JWT subject', async () => {
    req.headers.authorization = 'Bearer valid-token';

    mockVerify.mockReturnValue({
        sub: '-10'
    });

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
            statusCode: 401
        })
    );

    expect(mockFindUserById).not.toHaveBeenCalled();
});


test('should forward database errors to error middleware', async () => {
    req.headers.authorization = 'Bearer valid-token';

    mockVerify.mockReturnValue({
        sub: '10'
    });

    const databaseError = new Error('Database connection failed');

    mockFindUserById.mockRejectedValue(databaseError);

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith(databaseError);
});



    test('should authenticate a user with a valid JWT', async () => {
        req.headers.authorization = 'Bearer valid-token';

        const user = {
            id: 10,
            name: 'Test User',
            email: 'test@example.com'
        };

        mockVerify.mockReturnValue({
            sub: '10'
        });

        mockFindUserById.mockResolvedValue(user);

        await authenticate(req, res, next);

        expect(mockVerify).toHaveBeenCalledWith(
            'valid-token',
            'test-secret-for-taskflow-123456789',
            {
                algorithms: ['HS256'],
                issuer: 'taskflow-api',
                audience: 'taskflow-client'
            }
        );

        expect(req.user).toEqual(user);
        expect(next).toHaveBeenCalledWith();
        expect(next).toHaveBeenCalledTimes(1);
    });

});
