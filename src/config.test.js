/**
 * Tests for Frontend Configuration
 */

import { describe, it, expect } from 'vitest';
import {
    API_CONFIG,
    MAP_CONFIG,
    ANIMATION_CONFIG,
    RADAR_CONFIG,
    UI_CONFIG
} from './config';

describe('Frontend Configuration', () => {
    describe('API_CONFIG', () => {
        it('should have valid base URL', () => {
            expect(API_CONFIG.baseUrl).toBeDefined();
            expect(typeof API_CONFIG.baseUrl).toBe('string');
        });

        it('should have valid refresh interval', () => {
            expect(API_CONFIG.refreshInterval).toBeGreaterThan(0);
            expect(typeof API_CONFIG.refreshInterval).toBe('number');
        });

        it('should have valid timeout', () => {
            expect(API_CONFIG.timeout).toBeGreaterThan(0);
            expect(typeof API_CONFIG.timeout).toBe('number');
        });
    });

    describe('MAP_CONFIG', () => {
        it('should have valid default center', () => {
            expect(Array.isArray(MAP_CONFIG.defaultCenter)).toBe(true);
            expect(MAP_CONFIG.defaultCenter).toHaveLength(2);
            const [lat, lon] = MAP_CONFIG.defaultCenter;
            expect(lat).toBeGreaterThanOrEqual(-90);
            expect(lat).toBeLessThanOrEqual(90);
            expect(lon).toBeGreaterThanOrEqual(-180);
            expect(lon).toBeLessThanOrEqual(180);
        });

        it('should have valid zoom levels', () => {
            expect(MAP_CONFIG.defaultZoom).toBeGreaterThan(0);
            expect(MAP_CONFIG.minZoom).toBeGreaterThanOrEqual(0);
            expect(MAP_CONFIG.maxZoom).toBeGreaterThan(MAP_CONFIG.minZoom);
            expect(MAP_CONFIG.defaultZoom).toBeGreaterThanOrEqual(MAP_CONFIG.minZoom);
            expect(MAP_CONFIG.defaultZoom).toBeLessThanOrEqual(MAP_CONFIG.maxZoom);
        });

        it('should have valid base tile URLs', () => {
            expect(MAP_CONFIG.baseTiles.dark).toMatch(/^https?:\/\//);
            expect(MAP_CONFIG.baseTiles.labels).toMatch(/^https?:\/\//);
            expect(MAP_CONFIG.baseTiles.dark).toContain('{z}');
            expect(MAP_CONFIG.baseTiles.dark).toContain('{x}');
            expect(MAP_CONFIG.baseTiles.dark).toContain('{y}');
        });
    });

    describe('ANIMATION_CONFIG', () => {
        it('should have valid speed options', () => {
            expect(Array.isArray(ANIMATION_CONFIG.speeds)).toBe(true);
            expect(ANIMATION_CONFIG.speeds.length).toBeGreaterThan(0);

            ANIMATION_CONFIG.speeds.forEach((speed) => {
                expect(speed).toHaveProperty('label');
                expect(speed).toHaveProperty('value');
                expect(speed).toHaveProperty('fps');
                expect(typeof speed.label).toBe('string');
                expect(typeof speed.value).toBe('number');
                expect(typeof speed.fps).toBe('number');
                expect(speed.value).toBeGreaterThan(0);
                expect(speed.fps).toBeGreaterThan(0);
            });
        });

        it('should have valid default speed index', () => {
            expect(ANIMATION_CONFIG.defaultSpeedIndex).toBeGreaterThanOrEqual(0);
            expect(ANIMATION_CONFIG.defaultSpeedIndex).toBeLessThan(ANIMATION_CONFIG.speeds.length);
        });

        it('should have valid default opacity', () => {
            expect(ANIMATION_CONFIG.defaultOpacity).toBeGreaterThanOrEqual(0);
            expect(ANIMATION_CONFIG.defaultOpacity).toBeLessThanOrEqual(1);
        });

        it('should have valid opacity range', () => {
            expect(ANIMATION_CONFIG.opacityRange.min).toBe(0);
            expect(ANIMATION_CONFIG.opacityRange.max).toBe(1);
            expect(ANIMATION_CONFIG.opacityRange.step).toBeGreaterThan(0);
            expect(ANIMATION_CONFIG.opacityRange.step).toBeLessThanOrEqual(1);
        });
    });

    describe('RADAR_CONFIG', () => {
        it('should have valid tile size', () => {
            expect(RADAR_CONFIG.tileSize).toBeGreaterThan(0);
            expect(typeof RADAR_CONFIG.tileSize).toBe('number');
            // Common tile sizes are powers of 2
            expect([256, 512, 1024]).toContain(RADAR_CONFIG.tileSize);
        });

        it('should have valid zoom offset', () => {
            expect(typeof RADAR_CONFIG.zoomOffset).toBe('number');
        });

        it('should have valid attribution', () => {
            expect(typeof RADAR_CONFIG.attribution).toBe('string');
            expect(RADAR_CONFIG.attribution.length).toBeGreaterThan(0);
        });

        it('should have valid className', () => {
            expect(typeof RADAR_CONFIG.className).toBe('string');
            expect(RADAR_CONFIG.className.length).toBeGreaterThan(0);
        });
    });

    describe('UI_CONFIG', () => {
        it('should have valid transition duration', () => {
            expect(UI_CONFIG.transitionDuration).toBeGreaterThan(0);
            expect(typeof UI_CONFIG.transitionDuration).toBe('number');
        });

        it('should have valid min loading time', () => {
            expect(UI_CONFIG.minLoadingTime).toBeGreaterThanOrEqual(0);
            expect(typeof UI_CONFIG.minLoadingTime).toBe('number');
        });
    });

    describe('Configuration consistency', () => {
        it('should have matching map settings between frontend and backend expectations', () => {
            // This is a soft check - just verify the structure is reasonable
            expect(MAP_CONFIG.defaultCenter).toHaveLength(2);
            expect(MAP_CONFIG.defaultZoom).toBeLessThanOrEqual(MAP_CONFIG.maxZoom);
        });

        it('should have reasonable animation speed values', () => {
            // Speeds should be in ascending order
            const speeds = ANIMATION_CONFIG.speeds.map(s => s.value);
            for (let i = 1; i < speeds.length; i++) {
                expect(speeds[i]).toBeGreaterThanOrEqual(speeds[i - 1]);
            }
        });
    });
});
