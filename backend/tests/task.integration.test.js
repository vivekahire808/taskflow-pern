
import {
    describe,
    test,
    expect,
    beforeAll,
    beforeEach,
    afterAll
} from '@jest/globals';

import request from 'supertest';

import app from '../app.js';
import { db, pool } from '../config/db.js';
import { users } from '../db/schema.js';
import { env } from '../config/env.js';

describe('Task API Integration Tests', () => {

    // Ensure tests use only the test database.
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

    // Clean users and their related tasks before each test.
    beforeEach(async () => {
        await db.delete(users);
    });

    // Close PostgreSQL connection pool.
    afterAll(async () => {
        await pool.end();
    });

    // Helper function to register and login a user.
    const createAuthenticatedUser = async (email) => {

        const user = {
            name: 'Task Test User',
            email,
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

        return {
            user: loginResponse.body.data.user,
            token: loginResponse.body.data.token
        };
    };

    // ==========================================
    // CREATE TASK
    // ==========================================

    describe('POST /api/tasks', () => {

        test('should create a task successfully', async () => {

            const { token } = await createAuthenticatedUser(
                'create@example.com'
            );

            const response = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Learn automated testing',
                    description: 'Practice Jest and Supertest'
                });

            expect(response.statusCode).toBe(201);
            expect(response.body.status).toBe('success');

            expect(response.body.data.task).toMatchObject({
                title: 'Learn automated testing',
                description: 'Practice Jest and Supertest',
                status: 'pending'
            });
        });

    });

    // ==========================================
    // GET ALL TASKS
    // ==========================================

    describe('GET /api/tasks', () => {

        test('should return tasks belonging to authenticated user', async () => {

            const { token } = await createAuthenticatedUser(
                'getall@example.com'
            );

            await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'First task',
                    description: 'First description'
                });

            await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Second task',
                    description: 'Second description'
                });

            const response = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${token}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');

            expect(response.body.data.tasks).toHaveLength(2);
        });

    });

    // ==========================================
    // GET SINGLE TASK
    // ==========================================

    describe('GET /api/tasks/:id', () => {

        test('should return a task by its ID', async () => {

            const { token } = await createAuthenticatedUser(
                'getsingle@example.com'
            );

            const createResponse = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Test single task',
                    description: 'Testing task retrieval'
                });

            const taskId = createResponse.body.data.task.id;

            const response = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.statusCode).toBe(200);

            expect(response.body.data.task).toMatchObject({
                id: taskId,
                title: 'Test single task'
            });
        });

    });

    // ==========================================
    // UPDATE TASK
    // ==========================================

    describe('PATCH /api/tasks/:id', () => {

        test('should update a task successfully', async () => {

            const { token } = await createAuthenticatedUser(
                'update@example.com'
            );

            const createResponse = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Original task',
                    description: 'Original description'
                });

            const taskId = createResponse.body.data.task.id;

            const response = await request(app)
                .patch(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    status: 'completed'
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.status).toBe('success');

            expect(response.body.data.task.status).toBe('completed');

            expect(response.body.data.task.title).toBe(
                'Original task'
            );
        });

    });

    // ==========================================
    // DELETE TASK
    // ==========================================

    describe('DELETE /api/tasks/:id', () => {

        test('should delete a task successfully', async () => {

            const { token } = await createAuthenticatedUser(
                'delete@example.com'
            );

            const createResponse = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Task to delete',
                    description: 'This task will be deleted'
                });

            const taskId = createResponse.body.data.task.id;

            const deleteResponse = await request(app)
                .delete(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${token}`);

            expect(deleteResponse.statusCode).toBe(200);

            const getResponse = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${token}`);

            expect(getResponse.statusCode).toBe(404);
        });

    });

    // ==========================================
    // AUTHENTICATION CHECK
    // ==========================================

    describe('Task authentication', () => {

        test('should reject requests without a JWT token', async () => {

            const response = await request(app)
                .get('/api/tasks');

            expect(response.statusCode).toBe(401);
        });

    });

    // ==========================================
    // TASK OWNERSHIP CHECK
    // ==========================================

    describe('Task ownership', () => {

        test('should prevent one user from accessing another user task', async () => {

            const userA = await createAuthenticatedUser(
                'usera@example.com'
            );

            const createResponse = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${userA.token}`)
                .send({
                    title: 'Private task of User A',
                    description: 'Only User A should access this'
                });

            const taskId = createResponse.body.data.task.id;

            const userB = await createAuthenticatedUser(
                'userb@example.com'
            );

            const response = await request(app)
                .get(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${userB.token}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.message).toBe('Task not found');
        });

    });

});