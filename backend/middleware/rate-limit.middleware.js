
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

// General API limit: 100 requests per 15 minutes per IP.
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 'fail',
        message: 'Too many requests. Please try again later.'
    }
});

// Create separate limits for login and registration.
const createAuthLimiter = () => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,

    // Avoid interfering with automated integration tests.
    skip: () => env.nodeEnv === 'test',

    message: {
        status: 'fail',
        message: 'Too many authentication attempts. Please try again later.'
    }
});

export const loginLimiter = createAuthLimiter();
export const registerLimiter = createAuthLimiter();
