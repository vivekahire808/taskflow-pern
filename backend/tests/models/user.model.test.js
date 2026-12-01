
import { describe, test, expect, beforeEach, jest } from '@jest/globals';

const mockLimit = jest.fn();

const mockWhere = jest.fn(() => ({
    limit: mockLimit
}));

const mockFrom = jest.fn(() => ({
    where: mockWhere
}));

const mockSelect = jest.fn(() => ({
    from: mockFrom
}));

const mockDb = {
    select: mockSelect
};

jest.unstable_mockModule('../../config/db.js', () => ({
    db: mockDb
}));

const { findUserById } = await import('../../models/user.model.js');

describe('User Model Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockLimit.mockResolvedValue([]);
    });

    test('findUserById should return null when user does not exist', async () => {
        mockLimit.mockResolvedValue([]);

        const result = await findUserById(999);

        expect(result).toBeNull();

        expect(mockSelect).toHaveBeenCalledTimes(1);
        expect(mockFrom).toHaveBeenCalledTimes(1);
        expect(mockWhere).toHaveBeenCalledTimes(1);
        expect(mockLimit).toHaveBeenCalledWith(1);
    });
});
