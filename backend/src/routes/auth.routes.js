/**
 * auth.routes.js — Authentication routes
 *
 * POST /api/auth/login   — Authenticate with email and password (public)
 * GET  /api/auth/verify   — Check token validity (requires auth)
 * GET  /api/auth/me       — Get admin profile (requires auth)
 * PATCH /api/auth/me     — Update the authenticated admin's own profile
 */
const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { verifyToken, requireAdmin } = require('../middlewares/auth');
const { loginRules, updateProfileRules } = require('../validators/auth.validator');
const validate = require('../middlewares/validator');

const router = Router();

// Public — authenticate with email and password
router.post('/login', loginRules, validate, authController.login);

// Protected — requires valid token in Authorization header
router.get('/verify', verifyToken, authController.verify);

// Protected — get current admin's full profile
router.get('/me', verifyToken, authController.getProfile);

// Protected — update only the authenticated admin's own profile
router.patch('/me', verifyToken, requireAdmin, updateProfileRules, validate, authController.updateProfile);

module.exports = router;
