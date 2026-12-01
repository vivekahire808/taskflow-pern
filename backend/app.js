
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';

import errorMiddleware from './middleware/error.middleware.js';
import notFoundMiddleware from './middleware/not-found.middleware.js';
import { apiLimiter } from './middleware/rate-limit.middleware.js';

const app = express();

// Security middleware
app.use(helmet());

app.use(cors({
    origin: env.corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse incoming JSON
app.use(express.json({
    limit: '10kb'
}));

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'TaskFlow API is running'
    });
});

// General API rate limiting
app.use('/api', apiLimiter);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Handle unknown routes
app.use(notFoundMiddleware);

// Centralized error handling (must be last)
app.use(errorMiddleware);

export default app;
