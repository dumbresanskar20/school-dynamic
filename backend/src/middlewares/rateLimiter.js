/**
 * rateLimiter.js — Rate limiting middleware
 *
 * Prevents abuse by limiting the number of requests per IP address.
 * Two presets:
 *   - apiLimiter: general API calls (100 req / 15 min)
 *   - formLimiter: form submissions (5 req / 15 min) — stricter
 */
const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

/**
 * General API rate limiter
 * Applied to all /api routes by default
 */
const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.IS_DEVELOPMENT ? 10000 : env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,  // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,   // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many requests — please try again later',
  },
  skip: (req) => {
    // In development mode, skip rate limiting for localhost / 127.0.0.1
    if (env.IS_DEVELOPMENT) return true;
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
    return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  },
  keyGenerator: (req) => {
    // Use X-Forwarded-For if behind a proxy, otherwise req.ip
    return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
  },
});

/**
 * Form submission rate limiter
 * Stricter limit — applied to POST endpoints for forms
 */
const formLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.IS_DEVELOPMENT ? 1000 : env.FORM_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many form submissions — please wait before trying again',
  },
  skip: (req) => {
    if (env.IS_DEVELOPMENT) return true;
    return false;
  },
  keyGenerator: (req) => {
    return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
  },
});

module.exports = { apiLimiter, formLimiter };
