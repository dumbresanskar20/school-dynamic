/**
 * auth.validator.js — Validation rules for native JWT auth endpoints
 */
const { body } = require('express-validator');

const loginRules = [
  body('email')
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

const updateProfileRules = [
  body('name')
    .optional()
    .isString()
    .withMessage('Display name must be text')
    .bail()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Display name must be between 1 and 255 characters'),
  body('email')
    .optional()
    .isString()
    .withMessage('Email address must be text')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .bail()
    .isLength({ max: 191 })
    .withMessage('Email address is too long')
    .toLowerCase(),
  body('currentPassword')
    .optional()
    .isString()
    .withMessage('Current password must be text')
    .bail()
    .notEmpty()
    .withMessage('Current password cannot be empty'),
  body('newPassword')
    .optional()
    .isString()
    .withMessage('New password must be text')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('New password must be between 8 and 72 characters')
    .bail()
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('New password cannot exceed 72 bytes'),
  body().custom((_, { req }) => {
    const body = req.body || {};
    const hasProfileChange = ['name', 'email', 'newPassword']
      .some((field) => Object.prototype.hasOwnProperty.call(body, field));

    if (!hasProfileChange) {
      throw new Error('Provide at least one profile field to update');
    }

    if ((body.email !== undefined || body.newPassword !== undefined) && !body.currentPassword) {
      throw new Error('Current password is required to change your email or password');
    }

    return true;
  }),
];

module.exports = { loginRules, updateProfileRules };
