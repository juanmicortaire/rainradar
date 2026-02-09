/**
 * Tests for Server Configuration
 */

import { describe, it, expect } from 'vitest';
import { config } from './index.js';

describe('Server Configuration', () => {
    it('should have valid server settings', () => {
        expect(config.port).toBeDefined();
        expect(typeof config.port).toBe('number');
        expect(config.corsOrigin).toBeDefined();
        expect(typeof config.corsOrigin).toBe('string');
    });

    it('should have valid cache settings', () => {
        expect(config.cache).toBeDefined();
        expect(config.cache.tileTTL).toBeGreaterThan(0);
        expect(config.cache.metadataTTL).toBeGreaterThan(0);
        expect(config.cache.maxTiles).toBeGreaterThan(0);
        expect(config.cache.checkPeriod).toBeGreaterThan(0);
    });

    it('should have valid RainViewer settings', () => {
        expect(config.rainviewer).toBeDefined();
        expect(config.rainviewer.apiUrl).toMatch(/^https?:\/\//);
        expect(config.rainviewer.tileHost).toMatch(/^https?:\/\//);
        expect(config.rainviewer.tileSize).toBe(512);
        expect(config.rainviewer.colorScheme).toBeGreaterThanOrEqual(0);
    });

    it('should have valid AEMET settings', () => {
        expect(config.aemet).toBeDefined();
        expect(config.aemet.apiUrl).toMatch(/^https?:\/\//);
        expect(Array.isArray(config.aemet.radars)).toBe(true);
        expect(config.aemet.radars.length).toBeGreaterThan(0);
    });

    it('should have all required radar station properties', () => {
        config.aemet.radars.forEach((radar) => {
            expect(radar).toHaveProperty('id');
            expect(radar).toHaveProperty('name');
            expect(radar).toHaveProperty('lat');
            expect(radar).toHaveProperty('lon');
            expect(typeof radar.id).toBe('string');
            expect(typeof radar.name).toBe('string');
            expect(typeof radar.lat).toBe('number');
            expect(typeof radar.lon).toBe('number');
            // Valid lat/lon ranges
            expect(radar.lat).toBeGreaterThanOrEqual(-90);
            expect(radar.lat).toBeLessThanOrEqual(90);
            expect(radar.lon).toBeGreaterThanOrEqual(-180);
            expect(radar.lon).toBeLessThanOrEqual(180);
        });
    });

    it('should have valid map settings', () => {
        expect(config.map).toBeDefined();
        expect(Array.isArray(config.map.defaultCenter)).toBe(true);
        expect(config.map.defaultCenter).toHaveLength(2);
        expect(config.map.defaultZoom).toBeGreaterThan(0);
        expect(config.map.minZoom).toBeGreaterThanOrEqual(0);
        expect(config.map.maxZoom).toBeGreaterThan(config.map.minZoom);
    });

    it('should have valid prefetch tile coordinates', () => {
        expect(config.map.prefetchTile).toBeDefined();
        expect(config.map.prefetchTile.z).toBeGreaterThanOrEqual(0);
        expect(config.map.prefetchTile.x).toBeGreaterThanOrEqual(0);
        expect(config.map.prefetchTile.y).toBeGreaterThanOrEqual(0);

        // Validate tile is within bounds for its zoom level
        const maxTile = Math.pow(2, config.map.prefetchTile.z) - 1;
        expect(config.map.prefetchTile.x).toBeLessThanOrEqual(maxTile);
        expect(config.map.prefetchTile.y).toBeLessThanOrEqual(maxTile);
    });

    it('should have valid compositor settings', () => {
        expect(config.compositor).toBeDefined();
        expect(config.compositor.sourcePriority).toBeDefined();
        expect(typeof config.compositor.sourcePriority.aemet).toBe('number');
        expect(typeof config.compositor.sourcePriority.rainviewer).toBe('number');
        expect(config.compositor.blendRadius).toBeGreaterThan(0);
    });

    it('should have reasonable TTL values', () => {
        // Tile TTL should be at least 1 minute
        expect(config.cache.tileTTL).toBeGreaterThanOrEqual(60);
        // Metadata TTL should be at least 30 seconds
        expect(config.cache.metadataTTL).toBeGreaterThanOrEqual(30);
        // Check period should be reasonable
        expect(config.cache.checkPeriod).toBeGreaterThanOrEqual(60);
        expect(config.cache.checkPeriod).toBeLessThanOrEqual(600);
    });

    it('should enable AEMET only when API key is present', () => {
        if (config.aemet.apiKey) {
            expect(config.aemet.enabled).toBe(true);
        } else {
            expect(config.aemet.enabled).toBe(false);
        }
    });
});
