
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

import { env } from './env.js';
import * as schema from '../db/schema.js';

const { Pool } = pg;

export const pool = new Pool({
    connectionString: env.databaseUrl,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL error:', error);
});

export const db = drizzle(pool, {
    schema
});
