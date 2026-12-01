import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';

const requiredVariables = [
    'JWT_SECRET',
    nodeEnv === 'test' ? 'TEST_DATABASE_URL' : 'DATABASE_URL'
];

for (const variable of requiredVariables) {
    if (!process.env[variable]) {
        throw new Error(
            `Missing required environment variable: ${variable}`
        );
    }
}

if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters');
}

export const env = {
    nodeEnv,
    port: Number(process.env.PORT) || 5000,

    databaseUrl:
        nodeEnv === 'test'
            ? process.env.TEST_DATABASE_URL
            : process.env.DATABASE_URL,

    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
    corsOrigins: (
    process.env.CORS_ORIGINS ||
    'http://localhost:5173'
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
};