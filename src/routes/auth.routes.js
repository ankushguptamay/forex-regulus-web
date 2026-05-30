'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/auth.controller');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { authLimiter } = require('../middlewares/rateLimiter');
const { loginSchema, changePasswordSchema, createAdminSchema } = require('../validators/auth.validator');

// Public
router.post('/login', authLimiter, validate(loginSchema), ctrl.login);
router.post('/refresh', authLimiter, ctrl.refresh); // refresh token comes from the httpOnly cookie

// Protected
router.post('/logout', auth, ctrl.logout);
router.get('/me', auth, ctrl.me);
router.post('/change-password', auth, validate(changePasswordSchema), ctrl.changePassword);
router.post('/admins', auth, validate(createAdminSchema), ctrl.createAdmin);

module.exports = router;
