
import {
    describe,
    test,
    expect,
    beforeEach,
    jest
} from '@jest/globals';

// Drizzle mock functions
const mockReturning = jest.fn();
const mockValues = jest.fn(() => ({
    returning: mockReturning
}));
const mockInsert = jest.fn(() => ({
    values: mockValues
}));

const mockLimit = jest.fn();
const mockOrderBy = jest.fn();

const mockWhere = jest.fn(() => ({
    limit: mockLimit,
    orderBy: mockOrderBy
}));

const mockFrom = jest.fn(() => ({
    where: mockWhere
}));

const mockSelect = jest.fn(() => ({
    from: mockFrom
}));

const mockUpdateReturning = jest.fn();
const mockUpdateWhere = jest.fn(() => ({
    returning: mockUpdateReturning
}));
const mockSet = jest.fn(() => ({
    where: mockUpdateWhere
}));
const mockUpdate = jest.fn(() => ({
    set: mockSet
}));

const mockDeleteReturning = jest.fn();
const mockDeleteWhere = jest.fn(() => ({
    returning: mockDeleteReturning
}));
const mockDelete = jest.fn(() => ({
    where: mockDeleteWhere
}));

const mockDb = {
    insert: mockInsert,
    select: mockSelect,
    update: mockUpdate,
    delete: mockDelete
};

jest.unstable_mockModule('../../config/db.js', () => ({
    db: mockDb
}));

// Import the model after registering the mock.
const {
    createTask,
    findTasksByUser,
    findTaskById,
    updateTask,
    deleteTask
} = await import('../../models/task.model.js');

describe('Task Model Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockReturning.mockResolvedValue([]);
        mockLimit.mockResolvedValue([]);
        mockOrderBy.mockResolvedValue([]);
        mockUpdateReturning.mockResolvedValue([]);
        mockDeleteReturning.mockResolvedValue([]);
    });

    // CREATE TASK
    describe('createTask', () => {
        test('should create a task successfully', async () => {
            const task = {
                id: 1,
                user_id: 10,
                title: 'Learn Jest',
                description: 'Practice unit testing'
            };

            mockReturning.mockResolvedValue([task]);

            const result = await createTask({
                userId: 10,
                title: 'Learn Jest',
                description: 'Practice unit testing'
            });

            expect(result).toEqual(task);

            expect(mockInsert).toHaveBeenCalledTimes(1);
            expect(mockValues).toHaveBeenCalledWith({
                userId: 10,
                title: 'Learn Jest',
                description: 'Practice unit testing'
            });
            expect(mockReturning).toHaveBeenCalledTimes(1);
        });

        test('should use null when description is omitted', async () => {
            mockReturning.mockResolvedValue([
                { id: 2, description: null }
            ]);

            await createTask({
                userId: 10,
                title: 'Learn PostgreSQL'
            });

            expect(mockValues).toHaveBeenCalledWith({
                userId: 10,
                title: 'Learn PostgreSQL',
                description: null
            });
        });
    });

    // FIND ALL TASKS
    describe('findTasksByUser', () => {
        test('should return all tasks belonging to a user', async () => {
            const tasks = [
                { id: 1, title: 'First task' },
                { id: 2, title: 'Second task' }
            ];

            mockOrderBy.mockResolvedValue(tasks);

            const result = await findTasksByUser(10);

            expect(result).toEqual(tasks);
            expect(mockSelect).toHaveBeenCalledTimes(1);
            expect(mockFrom).toHaveBeenCalledTimes(1);
            expect(mockWhere).toHaveBeenCalledTimes(1);
            expect(mockOrderBy).toHaveBeenCalledTimes(1);
        });
    });

    // FIND TASK BY ID
    describe('findTaskById', () => {
        test('should return a task when it exists', async () => {
            const task = {
                id: 1,
                user_id: 10,
                title: 'Learn Jest'
            };

            mockLimit.mockResolvedValue([task]);

            const result = await findTaskById(1, 10);

            expect(result).toEqual(task);
            expect(mockLimit).toHaveBeenCalledWith(1);
        });

        test('should return null when task does not exist', async () => {
            mockLimit.mockResolvedValue([]);

            const result = await findTaskById(999, 10);

            expect(result).toBeNull();
        });
    });

    // UPDATE TASK
    describe('updateTask', () => {
        test('should update all supplied fields', async () => {
            const updatedTask = {
                id: 1,
                title: 'Updated title',
                description: 'Updated description',
                status: 'completed'
            };

            mockUpdateReturning.mockResolvedValue([updatedTask]);

            const result = await updateTask(1, 10, {
                title: 'Updated title',
                description: 'Updated description',
                status: 'completed'
            });

            expect(result).toEqual(updatedTask);

            expect(mockSet).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: 'Updated title',
                    description: 'Updated description',
                    status: 'completed'
                })
            );

            expect(mockUpdateWhere).toHaveBeenCalledTimes(1);
            expect(mockUpdateReturning).toHaveBeenCalledTimes(1);
        });

        test('should return null when no update fields are provided', async () => {
            const result = await updateTask(1, 10, {});

            expect(result).toBeNull();
            expect(mockUpdate).not.toHaveBeenCalled();
        });

        test('should return null when task does not exist', async () => {
            mockUpdateReturning.mockResolvedValue([]);

            const result = await updateTask(999, 10, {
                title: 'Updated title'
            });

            expect(result).toBeNull();
        });
    });

    // DELETE TASK
    describe('deleteTask', () => {
        test('should return deleted task ID', async () => {
            mockDeleteReturning.mockResolvedValue([{ id: 1 }]);

            const result = await deleteTask(1, 10);

            expect(result).toEqual({ id: 1 });
            expect(mockDelete).toHaveBeenCalledTimes(1);
            expect(mockDeleteWhere).toHaveBeenCalledTimes(1);
            expect(mockDeleteReturning).toHaveBeenCalledTimes(1);
        });

        test('should return null when task does not exist', async () => {
            mockDeleteReturning.mockResolvedValue([]);

            const result = await deleteTask(999, 10);

            expect(result).toBeNull();
        });
    });
});
