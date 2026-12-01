
import { sql } from 'drizzle-orm';

import { db, pool } from './db.js';

const checkDatabase = async () => {
    try {
        const result = await db.execute(
            sql`SELECT NOW() AS current_time`
        );

        console.log('Database connected successfully!');

        console.log('Database time:', result.rows[0].current_time);

    } catch (error) {
        console.error('Database connection failed:', error.message);

        process.exitCode = 1;

    } finally {
        await pool.end();
    }
};

checkDatabase();
