
import {
    pgTable,
    pgSequence,
    serial,
    integer,
    varchar,
    text,
    timestamp,
    index,
    unique,
    check,
    foreignKey
} from 'drizzle-orm/pg-core';

import { sql } from 'drizzle-orm';

// Existing sequence from node-pg-migrate
export const pgmigrationsIdSeq = pgSequence(
    'pgmigrations_id_seq',
    {
        startWith: '1',
        increment: '1',
        minValue: '1',
        maxValue: '2147483647',
        cache: '1'
    }
);

// Users table
export const users = pgTable(
    'users',
    {
        id: serial('id').primaryKey(),

        name: varchar('name', { length: 100 }).notNull(),

        email: varchar('email', { length: 255 }).notNull(),

        passwordHash: text('password_hash').notNull(),

        createdAt: timestamp('created_at', {
            withTimezone: true,
            mode: 'string'
        }).defaultNow().notNull()
    },
    (table) => [
        unique('users_email_key').on(table.email)
    ]
);

// Tasks table
export const tasks = pgTable(
    'tasks',
    {
        id: serial('id').primaryKey(),

        userId: integer('user_id').notNull(),

        title: varchar('title', { length: 200 }).notNull(),

        description: text('description'),

        status: varchar('status', { length: 20 })
            .default('pending')
            .notNull(),

        createdAt: timestamp('created_at', {
            withTimezone: true,
            mode: 'string'
        }).defaultNow().notNull(),

        updatedAt: timestamp('updated_at', {
            withTimezone: true,
            mode: 'string'
        }).defaultNow().notNull()
    },
    (table) => [
        foreignKey({
            columns: [table.userId],
            foreignColumns: [users.id],
            name: 'tasks_user_id_fkey'
        }).onDelete('cascade'),

        check(
    'tasks_status_check',
    sql`(status)::text = ANY ((ARRAY['pending'::character varying, 'in_progress'::character varying, 'completed'::character varying])::text[])`
),

check(
    'tasks_title_not_empty',
    sql`length(TRIM(BOTH FROM title)) > 0`
),

        index('idx_tasks_user_id').using(
            'btree',
            table.userId.asc().nullsLast().op('int4_ops')
        ),

        index('idx_tasks_user_created').using(
            'btree',
            table.userId.asc().nullsLast().op('int4_ops'),
            table.createdAt.desc().nullsFirst().op('int4_ops')
        )
    ]
);
