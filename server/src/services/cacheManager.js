/**
 * Cache Manager Service
 * 
 * Manages in-memory caching for:
 * - Radar frame metadata
 * - Tile images
 * - API responses
 */

import NodeCache from 'node-cache';
import { config } from '../config/index.js';
import { fetchRainviewerFrames, fetchRainviewerTile } from './rainviewerFetcher.js';
import { fetchAemetData } from './aemetFetcher.js';

// Cache instances
const metadataCache = new NodeCache({
    stdTTL: config.cache.metadataTTL,
    checkperiod: config.cache.checkPeriod,
    useClones: false
});

const tileCache = new NodeCache({
    stdTTL: config.cache.tileTTL,
    checkperiod: config.cache.checkPeriod,
    maxKeys: config.cache.maxTiles,
    useClones: false
});

// Cache statistics
let stats = {
    hits: 0,
    misses: 0,
    prefetches: 0
};

/**
 * Initialize cache
 */
export async function initializeCache() {
    console.log(`  Cache settings: TTL=${config.cache.tileTTL}s, Max=${config.cache.maxTiles} tiles`);
    return true;
}

/**
 * Get cached radar frames metadata
 */
export async function getFrames() {
    const cached = metadataCache.get('frames');
    if (cached) {
        stats.hits++;
        return cached;
    }

    stats.misses++;

    // Fetch fresh data
    const frames = await fetchRainviewerFrames();
    metadataCache.set('frames', frames);

    return frames;
}

/**
 * Get a tile from cache or fetch it
 */
export async function getTile(source, path, z, x, y) {
    const cacheKey = `${source}:${path}:${z}:${x}:${y}`;

    // Check cache first
    const cached = tileCache.get(cacheKey);
    if (cached) {
        stats.hits++;
        return cached;
    }

    stats.misses++;

    // Fetch tile based on source
    let tileBuffer;

    if (source === 'rainviewer') {
        tileBuffer = await fetchRainviewerTile(path, z, x, y);
    } else if (source === 'aemet') {
        // AEMET tiles handled separately
        tileBuffer = null;
    }

    if (tileBuffer) {
        tileCache.set(cacheKey, tileBuffer);
    }

    return tileBuffer;
}

/**
 * Prefetch radar data for current and upcoming frames
 */
export async function prefetchRadarData() {
    try {
        stats.prefetches++;

        // Fetch fresh frame metadata
        const data = await fetchRainviewerFrames();
        metadataCache.set('frames', data);

        console.log(`  Prefetched ${data.frames.length} frames metadata`);

        // Optionally prefetch tiles for common zoom levels and center
        // This is expensive, so we only do it for the most recent frames
        // at common zoom levels configured in settings
        const recentFrames = data.frames.slice(-3); // Last 3 frames
        const prefetchTile = config.map.prefetchTile;

        let prefetchedTiles = 0;
        for (const frame of recentFrames) {
            const cacheKey = `rainviewer:${frame.path}:${prefetchTile.z}:${prefetchTile.x}:${prefetchTile.y}`;
            if (!tileCache.has(cacheKey)) {
                try {
                    const tile = await fetchRainviewerTile(frame.path, prefetchTile.z, prefetchTile.x, prefetchTile.y);
                    if (tile) {
                        tileCache.set(cacheKey, tile);
                        prefetchedTiles++;
                    }
                } catch (e) {
                    // Ignore individual tile fetch errors
                }
            }
        }

        if (prefetchedTiles > 0) {
            console.log(`  Prefetched ${prefetchedTiles} center tiles`);
        }

        return data;
    } catch (error) {
        console.error('Prefetch error:', error.message);
        return null;
    }
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
    return {
        ...stats,
        metadataKeys: metadataCache.keys().length,
        tileKeys: tileCache.keys().length,
        hitRate: stats.hits + stats.misses > 0
            ? (stats.hits / (stats.hits + stats.misses) * 100).toFixed(1) + '%'
            : '0%'
    };
}

/**
 * Clear all caches
 */
export function clearCache() {
    metadataCache.flushAll();
    tileCache.flushAll();
    stats = { hits: 0, misses: 0, prefetches: 0 };
}
