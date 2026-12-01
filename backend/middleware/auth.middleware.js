
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { findUserById } from '../models/user.model.js';

import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const authenticate = asyncHandler(async (req, res, next) => {
    // 1. Read Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AppError(
            'Authentication required. Please provide a token.',
            401
        );
    }

    // 2. Extract token
    const token = authHeader.split(' ')[1];

    if (!token) {
        throw new AppError('Invalid authentication token', 401);
    }

    // 3. Verify JWT
    let decoded;

    try {
        decoded = jwt.verify(token, env.jwtSecret, {
            algorithms: ['HS256'],
            issuer: 'taskflow-api',
            audience: 'taskflow-client'
        });
    } catch {
        throw new AppError(
            'Invalid or expired authentication token',
            401
        );
    }

    // 4. Validate token subject
    const userId = Number(decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        throw new AppError('Invalid authentication token', 401);
    }

    // 5. Confirm user still exists
    const user = await findUserById(userId);

    if (!user) {
        throw new AppError(
            'The user associated with this token no longer exists',
            401
        );
    }

    // 6. Attach authenticated user to request
    req.user = user;

    // 7. Continue to the next handler
    next();
});

export default authenticate;
