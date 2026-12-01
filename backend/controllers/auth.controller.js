
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

import {
    createUser,
    findUserByEmail
} from '../models/user.model.js';

import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const registerController = asyncHandler(
    async (req, res) => {
        const { name, email, password } = req.body;

        // 1. Check whether the email already exists
        const existingUser = await findUserByEmail(email);

        if (existingUser) {
            throw new AppError(
                'Email is already registered',
                409
            );
        }

        // 2. Hash the password
        const passwordHash = await bcrypt.hash(password, 12);

        // 3. Save the user in PostgreSQL
        let user;

        try {
            user = await createUser({
                name,
                email,
                passwordHash
            });
        } catch (error) {
            // Handle duplicate email even if two requests
            // arrive at almost the same time.
            if (error.code === '23505') {
                throw new AppError(
                    'Email is already registered',
                    409
                );
            }

            throw error;
        }

        // 4. Send response without password hash
        res.status(201).json({
            status: 'success',
            message: 'Account created successfully',
            data: {
                user
            }
        });
    }
);


export const loginController = asyncHandler(
    async (req, res) => {
        const { email, password } = req.body;

        // 1. Find user by email
        const user = await findUserByEmail(email);

        // 2. Check user existence and password
        if (
            !user ||
            !(await bcrypt.compare(password, user.password_hash))
        ) {
            throw new AppError(
                'Invalid email or password',
                401
            );
        }

        // 3. Generate JWT
        const token = jwt.sign(
            {
                sub: String(user.id)
            },
            env.jwtSecret,
            {
                expiresIn: env.jwtExpiresIn,
                issuer: 'taskflow-api',
                audience: 'taskflow-client'
            }
        );

        // 4. Send response
        res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            }
        });
    }
);

