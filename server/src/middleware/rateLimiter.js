/**
 * Rate Limiting Middleware
 *
 * Prevents abuse of the tile proxy endpoints
 */

import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for tile endpoints
 * Allows 100 requests per minute per IP
 */
export const tileLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests',
        message: 'You have exceeded the 100 requests per minute limit. Please try again later.',
        retryAfter: 60
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable `X-RateLimit-*` headers
    // Skip rate limiting for requests from localhost in development
    skip: (req) => {
        if (process.env.NODE_ENV === 'development') {
            const ip = req.ip || req.connection.remoteAddress;
            return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
        }
        return false;
    }
});

/**
 * Rate limiter for metadata endpoints
 * More lenient since metadata is lightweight
 * Allows 60 requests per minute per IP
 */
export const metadataLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60, // Limit each IP to 60 requests per windowMs
    message: {
        error: 'Too many requests',
        message: 'You have exceeded the 60 requests per minute limit. Please try again later.',
        retryAfter: 60
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
        if (process.env.NODE_ENV === 'development') {
            const ip = req.ip || req.connection.remoteAddress;
            return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
        }
        return false;
    }
});

/**
 * Strict rate limiter for sensitive operations
 * Allows 20 requests per minute per IP
 */
export const strictLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20, // Limit each IP to 20 requests per windowMs
    message: {
        error: 'Too many requests',
        message: 'You have exceeded the rate limit. Please try again later.',
        retryAfter: 60
    },
    standardHeaders: true,
    legacyHeaders: false
});
