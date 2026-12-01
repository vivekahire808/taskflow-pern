export const up = (pgm) => {
    pgm.sql(`
        CREATE TABLE users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE tasks (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL
                REFERENCES users(id)
                ON DELETE CASCADE,

            title VARCHAR(200) NOT NULL,
            description TEXT,

            status VARCHAR(20) NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'in_progress', 'completed')),

            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

            CONSTRAINT tasks_title_not_empty
                CHECK (LENGTH(TRIM(title)) > 0)
        );

        CREATE INDEX idx_tasks_user_id
        ON tasks(user_id);

        CREATE INDEX idx_tasks_user_created
        ON tasks(user_id, created_at DESC);
    `);
};

export const down = (pgm) => {
    pgm.sql(`
        DROP TABLE IF EXISTS tasks;
        DROP TABLE IF EXISTS users;
    `);
};