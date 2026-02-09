/**
 * Tiles API Routes
 *
 * Proxy and cache radar tiles from various sources
 */

import { Router } from 'express';
import { getTile } from '../services/cacheManager.js';
import { tileLimiter } from '../middleware/rateLimiter.js';

export const router = Router();

// Apply rate limiting to all tile routes
router.use(tileLimiter);

/**
 * Validate tile coordinates for Web Mercator projection
 * @param {number} z - Zoom level
 * @param {number} x - X tile coordinate
 * @param {number} y - Y tile coordinate
 * @returns {Object} { valid: boolean, error?: string }
 */
function validateTileCoordinates(z, x, y) {
    // Check if coordinates are valid numbers
    if (isNaN(z) || isNaN(x) || isNaN(y)) {
        return { valid: false, error: 'Coordinates must be valid numbers' };
    }

    // Check if coordinates are integers
    if (!Number.isInteger(z) || !Number.isInteger(x) || !Number.isInteger(y)) {
        return { valid: false, error: 'Coordinates must be integers' };
    }

    // Validate zoom level (0-20 is reasonable for web maps)
    if (z < 0 || z > 20) {
        return { valid: false, error: `Zoom level must be between 0 and 20, got ${z}` };
    }

    // Validate x and y bounds for the given zoom level
    // For Web Mercator: valid range is 0 to (2^z - 1)
    const maxTileIndex = Math.pow(2, z) - 1;

    if (x < 0 || x > maxTileIndex) {
        return { valid: false, error: `X coordinate must be between 0 and ${maxTileIndex} for zoom level ${z}, got ${x}` };
    }

    if (y < 0 || y > maxTileIndex) {
        return { valid: false, error: `Y coordinate must be between 0 and ${maxTileIndex} for zoom level ${z}, got ${y}` };
    }

    return { valid: true };
}

/**
 * GET /api/tiles/rainviewer/:path/:z/:x/:y
 * 
 * Proxy RainViewer tiles with caching
 * The path includes the frame timestamp path (e.g., /v2/radar/1234567890)
 */
router.get('/rainviewer/*', async (req, res) => {
    try {
        // Parse the path - format: /rainviewer/v2/radar/timestamp/z/x/y
        const fullPath = req.params[0];
        const parts = fullPath.split('/');

        // Last 3 parts are z, x, y
        const y = parseInt(parts.pop(), 10);
        const x = parseInt(parts.pop(), 10);
        const z = parseInt(parts.pop(), 10);

        // Rest is the frame path
        const framePath = '/' + parts.join('/');

        // Validate coordinates
        const validation = validateTileCoordinates(z, x, y);
        if (!validation.valid) {
            return res.status(400).json({
                error: 'Invalid tile coordinates',
                details: validation.error,
                received: { z, x, y }
            });
        }

        // Get tile (from cache or fetch)
        const tile = await getTile('rainviewer', framePath, z, x, y);

        if (!tile) {
            // Return transparent tile for empty areas
            res.set('Content-Type', 'image/png');
            res.set('Cache-Control', 'public, max-age=300'); // 5 min cache
            return res.status(204).end();
        }

        // Set headers
        res.set('Content-Type', 'image/png');
        res.set('Cache-Control', 'public, max-age=1800'); // 30 min cache
        res.set('X-Cache', 'HIT'); // Will be set properly later

        res.send(tile);
    } catch (error) {
        console.error('Tile proxy error:', error);
        res.status(500).json({ error: 'Failed to fetch tile' });
    }
});

/**
 * GET /api/tiles/aemet/:radarId/:z/:x/:y
 *
 * Serve AEMET radar tiles (FUTURE IMPLEMENTATION)
 *
 * Implementation requirements:
 * 1. Set AEMET_API_KEY in environment variables (register at https://opendata.aemet.es/)
 * 2. Implement GeoTIFF to PNG tile conversion using Sharp library
 * 3. Add coordinate transformation (AEMET projection -> Web Mercator)
 * 4. Cache processed tiles with appropriate TTL
 * 5. Handle AEMET API rate limits (documentation unclear on limits)
 *
 * Technical notes:
 * - AEMET provides radar images in GeoTIFF format
 * - Data is available for 12 Spanish radar stations (see config/index.js)
 * - Resolution is higher than RainViewer for Spain
 * - Update frequency: ~10 minutes
 *
 * Related files:
 * - services/aemetFetcher.js (API integration functions)
 * - config/index.js (radar station list and settings)
 */
router.get('/aemet/:radarId/:z/:x/:y', async (req, res) => {
    res.status(501).json({
        error: 'AEMET tile serving not yet implemented',
        message: 'GeoTIFF processing and tile generation required',
        requiredSteps: [
            'Configure AEMET_API_KEY environment variable',
            'Implement GeoTIFF to PNG tile conversion',
            'Add coordinate transformation logic',
            'Integrate with cache manager'
        ],
        documentation: 'https://opendata.aemet.es/',
        requestedRadar: req.params.radarId,
        requestedTile: { z: parseInt(req.params.z), x: parseInt(req.params.x), y: parseInt(req.params.y) }
    });
});

/**
 * GET /api/tiles/composite/:timestamp/:z/:x/:y
 *
 * Serve composited tiles from multiple sources (FUTURE IMPLEMENTATION)
 *
 * Implementation requirements:
 * 1. Complete AEMET tile serving implementation first
 * 2. Implement image compositing logic using Sharp
 * 3. Apply priority-based overlay (AEMET over RainViewer for Spain)
 * 4. Add edge blending for smooth transitions between sources
 * 5. Cache composite tiles separately from source tiles
 *
 * Technical approach:
 * - Fetch tiles from all available sources (RainViewer + AEMET)
 * - Layer them based on sourcePriority config (see config/index.js)
 * - Blend edges within blendRadius pixels
 * - Apply opacity/transparency for seamless overlay
 * - Cache result with shorter TTL (composite invalidates when any source updates)
 *
 * Performance considerations:
 * - Pre-compute composites for common zoom levels during prefetch
 * - Use Sharp's composite() API for efficient image blending
 * - Monitor memory usage (Sharp buffers can be large)
 */
router.get('/composite/:timestamp/:z/:x/:y', async (req, res) => {
    res.status(501).json({
        error: 'Composite tiles not yet implemented',
        message: 'Multi-source tile compositing requires AEMET integration',
        requiredSteps: [
            'Complete AEMET tile serving',
            'Implement Sharp-based compositing',
            'Add priority and blending logic',
            'Integrate with cache manager'
        ],
        requestedComposite: {
            timestamp: parseInt(req.params.timestamp),
            z: parseInt(req.params.z),
            x: parseInt(req.params.x),
            y: parseInt(req.params.y)
        }
    });
});
