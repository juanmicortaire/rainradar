/**
 * Metadata API Routes
 *
 * Provides endpoints for radar frame metadata
 */

import { Router } from 'express';
import { getFrames, getCacheStats } from '../services/cacheManager.js';
import { getAemetRadarStations, fetchAemetData } from '../services/aemetFetcher.js';
import { metadataLimiter } from '../middleware/rateLimiter.js';

export const router = Router();

// Apply rate limiting to all metadata routes
router.use(metadataLimiter);

/**
 * GET /api/metadata/frames
 * 
 * Returns available radar frames with timestamps and tile URLs
 */
router.get('/frames', async (req, res) => {
    try {
        const data = await getFrames();

        // Add tile URL patterns for frontend
        const response = {
            frames: data.frames.map(frame => ({
                time: frame.time,
                path: frame.path,
                type: frame.type,
                source: frame.source,
                // Provide both direct URL and proxied URL
                tileUrl: `/api/tiles/rainviewer${frame.path}/{z}/{x}/{y}`,
                directUrl: `https://tilecache.rainviewer.com${frame.path}/512/{z}/{x}/{y}/4/1_1.png`
            })),
            generated: data.generated,
            cacheStats: getCacheStats()
        };

        res.json(response);
    } catch (error) {
        console.error('Frames fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch radar frames' });
    }
});

/**
 * GET /api/metadata/sources
 * 
 * Returns information about available data sources
 */
router.get('/sources', async (req, res) => {
    try {
        const aemet = await fetchAemetData();

        res.json({
            sources: [
                {
                    id: 'rainviewer',
                    name: 'RainViewer',
                    coverage: 'Global',
                    enabled: true,
                    resolution: '~1km',
                    updateInterval: '10 min'
                },
                {
                    id: 'aemet',
                    name: 'AEMET',
                    coverage: 'Spain',
                    enabled: aemet.enabled,
                    resolution: '1km',
                    updateInterval: '10 min',
                    radars: aemet.radars || []
                }
            ]
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch sources' });
    }
});

/**
 * GET /api/metadata/stats
 * 
 * Returns cache statistics
 */
router.get('/stats', (req, res) => {
    res.json(getCacheStats());
});
