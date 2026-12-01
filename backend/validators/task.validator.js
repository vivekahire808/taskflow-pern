
import { body, param, validationResult } from 'express-validator';

const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: 'fail',
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

// Validate task ID in URL
export const validateTaskId = [
    param('id')
        .isInt({ min: 1 })
        .withMessage('Task ID must be a positive integer'),

    handleValidationErrors
];

// Validate task creation
export const validateCreateTask = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Task title is required')
        .isLength({ max: 200 })
        .withMessage('Task title cannot exceed 200 characters'),

    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string'),

    handleValidationErrors
];

// Validate partial task updates
export const validateUpdateTask = [
    body()
        .custom((value) => {
            if (
                !value ||
                typeof value !== 'object' ||
                Array.isArray(value) ||
                Object.keys(value).length === 0
            ) {
                throw new Error('Provide at least one field to update');
            }

            const allowedFields = ['title', 'description', 'status'];

            if (Object.keys(value).some(
                (field) => !allowedFields.includes(field)
            )) {
                throw new Error('Unknown or unsupported update field');
            }

            return true;
        }),

    body('title')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Task title cannot be empty')
        .isLength({ max: 200 })
        .withMessage('Task title cannot exceed 200 characters'),

    body('description')
        .optional()
        .isString()
        .withMessage('Description must be a string'),

    body('status')
        .optional()
        .isIn(['pending', 'in_progress', 'completed'])
        .withMessage('Invalid task status'),

    handleValidationErrors
];
