
import express from 'express';

import {
    registerController,
    loginController
} from '../controllers/auth.controller.js';

import {
    loginLimiter,
    registerLimiter
} from '../middleware/rate-limit.middleware.js';

import {
    validateRegister,
    validateLogin
} from '../validators/auth.validator.js';

import authenticate from '../middleware/auth.middleware.js';

const router = express.Router();

router.post(
    '/register',
    registerLimiter,
    validateRegister,
    registerController
);

router.post(
    '/login',
    loginLimiter,
    validateLogin,
    loginController
);

router.get(
    '/me',
    authenticate,
    (req, res) => {
        res.status(200).json({
            status: 'success',
            data: {
                user: req.user
            }
        });
    }
);

export default router;
