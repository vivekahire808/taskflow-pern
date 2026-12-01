
import { eq, and, desc, sql } from 'drizzle-orm';

import { db } from '../config/db.js';
import { tasks } from '../db/schema.js';

// Select fields using the same names as the previous raw SQL results.
const taskSelection = {
    id: tasks.id,
    user_id: tasks.userId,
    title: tasks.title,
    description: tasks.description,
    status: tasks.status,
    created_at: tasks.createdAt,
    updated_at: tasks.updatedAt
};

// 1. Create a new task
export const createTask = async ({
    userId,
    title,
    description
}) => {
    const [task] = await db
        .insert(tasks)
        .values({
            userId,
            title,
            description: description || null
        })
        .returning(taskSelection);

    return task;
};

// 2. Find all tasks belonging to a user
export const findTasksByUser = async (userId) => {
    const userTasks = await db
        .select(taskSelection)
        .from(tasks)
        .where(eq(tasks.userId, userId))
        .orderBy(desc(tasks.createdAt));

    return userTasks;
};

// 3. Find one task belonging to a user
export const findTaskById = async (taskId, userId) => {
    const [task] = await db
        .select(taskSelection)
        .from(tasks)
        .where(
            and(
                eq(tasks.id, taskId),
                eq(tasks.userId, userId)
            )
        )
        .limit(1);

    return task || null;
};

// 4. Update a task
export const updateTask = async (taskId, userId, updates) => {
    const values = {};

    if (updates.title !== undefined) {
        values.title = updates.title;
    }

    if (updates.description !== undefined) {
        values.description = updates.description;
    }

    if (updates.status !== undefined) {
        values.status = updates.status;
    }

    // Preserve the previous behavior for empty updates.
    if (Object.keys(values).length === 0) {
        return null;
    }

    // Update timestamp using PostgreSQL's current time.
    values.updatedAt = sql`NOW()`;

    const [task] = await db
        .update(tasks)
        .set(values)
        .where(
            and(
                eq(tasks.id, taskId),
                eq(tasks.userId, userId)
            )
        )
        .returning(taskSelection);

    return task || null;
};

// 5. Delete a task
export const deleteTask = async (taskId, userId) => {
    const [deletedTask] = await db
        .delete(tasks)
        .where(
            and(
                eq(tasks.id, taskId),
                eq(tasks.userId, userId)
            )
        )
        .returning({
            id: tasks.id
        });

    return deletedTask || null;
};
