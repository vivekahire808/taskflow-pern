
import {
    describe,
    test,
    expect,
    beforeAll,
    beforeEach,
    afterAll
} from '@jest/globals';

import request from 'supertest';
import jwt from 'jsonwebtoken';

import app from '../app.js';
import { db, pool } from '../config/db.js';
import { users } from '../db/schema.js';
import { env } from '../config/env.js';

describe('Authentication API Integration Tests', () => {

    beforeAll(async () => {
        if (
            env.nodeEnv !== 'test' ||
            !env.databaseUrl.includes('taskflow_pern_test')
        ) {
            throw new Error(
                'Tests must use the taskflow_pern_test database'
            );
        }
    });

    beforeEach(async () => {
        await db.delete(users);
    });

    afterAll(async () => {
        await pool.end();
    });

    // REGISTRATION
    describe('POST /api/auth/register', () => {

        test('should register a new user successfully', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: 'testuser@example.com',
                    password: 'Password123!'
                });

            expect(response.statusCode).toBe(201);
            expect(response.body.status).toBe('success');

            expect(response.body.data.user).toMatchObject({
                name: 'Test User',
                email: 'testuser@example.com'
            });

            expect(response.body.data.user)
                .not.toHaveProperty('password_hash');
        });

        test('should reject an invalid email', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: 'invalid-email',
                    password: 'Password123!'
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.status).toBe('fail');

            expect(response.body.errors).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        field: 'email'
                    })
                ])
            );
        });

        test('should reject duplicate email registration', async () => {
            const user = {
                name: 'Test User',
                email: 'duplicate@example.com',
                password: 'Password123!'
            };

            const firstResponse = await request(app)
                .post('/api/auth/register')
                .send(user);

            expect(firstResponse.statusCode).toBe(201);

            const secondResponse = await request(app)
                .post('/api/auth/register')
                .send(user);

            expect(secondResponse.statusCode).toBe(409);
            expect(secondResponse.body.status).toBe('fail');

            expect(secondResponse.body.message).toBe(
                'Email is already registered'
            );
        });
    });

    // LOGIN
    describe('POST /api/auth/login', () => {

        const testUser = {
            name: 'Login Test User',
            email: 'loginuser@example.com',
            password: 'Password123!'
        };

        test('should login successfully with correct credentials', async () => {
            await request(app)
                .post('/api/auth/register')
                .send(testUser);

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.data.token).toBeDefined();

            expect(response.body.data.user).toMatchObject({
                name: testUser.name,
                email: testUser.email
            });

            expect(response.body.data.user)
                .not.toHaveProperty('password_hash');
        });

        test('should reject an incorrect password', async () => {
            await request(app)
                .post('/api/auth/register')
                .send(testUser);

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: 'WrongPassword123!'
                });

            expect(response.statusCode).toBe(401);

            expect(response.body.message).toBe(
                'Invalid email or password'
            );
        });

        test('should reject an email that does not exist', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'unknown@example.com',
                    password: 'Password123!'
                });

            expect(response.statusCode).toBe(401);

            expect(response.body.message).toBe(
                'Invalid email or password'
            );
        });
    });

    // JWT AUTHENTICATION
    describe('GET /api/auth/me', () => {

        test('should return authenticated user with valid JWT', async () => {
            const user = {
                name: 'Profile Test User',
                email: 'profile@example.com',
                password: 'Password123!'
            };

            await request(app)
                .post('/api/auth/register')
                .send(user);

            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                    email: user.email,
                    password: user.password
                });

            expect(loginResponse.statusCode).toBe(200);

            const token = loginResponse.body.data.token;

            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');

            expect(response.body.data.user).toMatchObject({
                name: user.name,
                email: user.email
            });

            expect(response.body.data.user)
                .not.toHaveProperty('password_hash');
        });

        test('should reject a request without an authorization token', async () => {
            const response = await request(app)
                .get('/api/auth/me');

            expect(response.statusCode).toBe(401);
            expect(response.body.status).toBe('fail');

            expect(response.body.message).toBe(
                'Authentication required. Please provide a token.'
            );
        });

        test('should reject an invalid JWT token', async () => {
            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid-token');

            expect(response.statusCode).toBe(401);

            expect(response.body.message).toBe(
                'Invalid or expired authentication token'
            );
        });

        test('should reject an expired JWT token', async () => {
            const expiredToken = jwt.sign(
                { sub: '1' },
                env.jwtSecret,
                {
                    expiresIn: '-1s',
                    issuer: 'taskflow-api',
                    audience: 'taskflow-client'
                }
            );

            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${expiredToken}`);

            expect(response.statusCode).toBe(401);

            expect(response.body.message).toBe(
                'Invalid or expired authentication token'
            );
        });

        test('should reject a JWT with an incorrect issuer', async () => {
            const token = jwt.sign(
                { sub: '1' },
                env.jwtSecret,
                {
                    expiresIn: '15m',
                    issuer: 'incorrect-issuer',
                    audience: 'taskflow-client'
                }
            );

            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);

            expect(response.statusCode).toBe(401);
        });
    });

    // SECURITY HEADERS
    describe('Security Headers', () => {

        test('should include Helmet security headers', async () => {
            const response = await request(app)
                .get('/health');

            expect(response.statusCode).toBe(200);

            expect(response.headers).toHaveProperty(
                'x-content-type-options',
                'nosniff'
            );

            expect(response.headers).toHaveProperty(
                'x-frame-options'
            );

            expect(response.headers).toHaveProperty(
                'content-security-policy'
            );

            expect(response.headers).toHaveProperty(
                'strict-transport-security'
            );
        });
    });

    // CORS SECURITY
    describe('CORS Security', () => {

        test('should allow requests from configured frontend origins', async () => {
            const response = await request(app)
                .get('/health')
                .set('Origin', 'http://localhost:5173');

            expect(response.statusCode).toBe(200);

            expect(response.headers['access-control-allow-origin'])
                .toBe('http://localhost:5173');
        });

        test('should not allow unconfigured frontend origins', async () => {
            const response = await request(app)
                .get('/health')
                .set('Origin', 'http://malicious-site.com');

            expect(response.statusCode).toBe(200);

            expect(response.headers)
                .not.toHaveProperty('access-control-allow-origin');
        });

        test('should handle preflight OPTIONS requests', async () => {
            const response = await request(app)
                .options('/api/auth/login')
                .set('Origin', 'http://localhost:5173')
                .set('Access-Control-Request-Method', 'POST')
                .set(
                    'Access-Control-Request-Headers',
                    'content-type,authorization'
                );

            expect(response.statusCode).toBe(204);

            expect(response.headers['access-control-allow-origin'])
                .toBe('http://localhost:5173');

            expect(response.headers['access-control-allow-methods'])
                .toContain('POST');

            expect(response.headers['access-control-allow-headers'])
                .toContain('Authorization');
        });
    });
});
