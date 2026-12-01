
import { eq } from 'drizzle-orm';

import { db } from '../config/db.js';
import { users } from '../db/schema.js';

// Create a new user
export const createUser = async ({
    name,
    email,
    passwordHash
}) => {
    const [user] = await db
        .insert(users)
        .values({
            name,
            email,
            passwordHash
        })
        .returning({
            id: users.id,
            name: users.name,
            email: users.email,
            created_at: users.createdAt
        });

    return user;
};

// Find a user by email
export const findUserByEmail = async (email) => {
    const [user] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            password_hash: users.passwordHash,
            created_at: users.createdAt
        })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

    return user || null;
};

// Find a user by ID
export const findUserById = async (id) => {
    const [user] = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            created_at: users.createdAt
        })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

    return user || null;
};
