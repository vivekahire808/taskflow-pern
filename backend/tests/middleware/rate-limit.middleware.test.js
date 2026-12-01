
import { jest, describe, test, expect, beforeEach } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import { rateLimit } from 'express-rate-limit';

describe('Rate Limiting Middleware', () => {
    let app;

    beforeEach(() => {
        app = express();

        const limiter = rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 2,
            standardHeaders: true,
            legacyHeaders: false,
            message: {
                status: 'fail',
                message: 'Too many requests. Please try again later.'
            }
        });

        app.use(limiter);

        app.get('/test', (req, res) => {
            res.status(200).json({
                message: 'Request successful'
            });
        });
    });

    test('should allow requests within the configured limit', async () => {
        const firstResponse = await request(app).get('/test');
        const secondResponse = await request(app).get('/test');

        expect(firstResponse.statusCode).toBe(200);
        expect(secondResponse.statusCode).toBe(200);
    });

    test('should block requests exceeding the configured limit', async () => {
        await request(app).get('/test');
        await request(app).get('/test');

        const thirdResponse = await request(app).get('/test');

        expect(thirdResponse.statusCode).toBe(429);

        expect(thirdResponse.body).toEqual({
            status: 'fail',
            message: 'Too many requests. Please try again later.'
        });
    });

    test('should include rate limit headers', async () => {
        const response = await request(app).get('/test');

        expect(response.headers).toHaveProperty('ratelimit-limit');
        expect(response.headers).toHaveProperty('ratelimit-remaining');
    });
});
