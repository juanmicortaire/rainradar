/**
 * Tests for Tile Coordinate Validation
 */

import { describe, it, expect } from 'vitest';

/**
 * Validate tile coordinates for Web Mercator projection
 * (Extracted from tiles.js for testing)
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

describe('Tile Coordinate Validation', () => {
    describe('Valid coordinates', () => {
        it('should validate correct coordinates at zoom 0', () => {
            const result = validateTileCoordinates(0, 0, 0);
            expect(result.valid).toBe(true);
        });

        it('should validate correct coordinates at zoom 6', () => {
            const result = validateTileCoordinates(6, 31, 24);
            expect(result.valid).toBe(true);
        });

        it('should validate max coordinates for zoom level', () => {
            // At zoom 3, max tile is (2^3 - 1) = 7
            const result = validateTileCoordinates(3, 7, 7);
            expect(result.valid).toBe(true);
        });

        it('should validate coordinates at max zoom', () => {
            const result = validateTileCoordinates(20, 100, 100);
            expect(result.valid).toBe(true);
        });
    });

    describe('Invalid zoom levels', () => {
        it('should reject negative zoom', () => {
            const result = validateTileCoordinates(-1, 0, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Zoom level must be between 0 and 20');
        });

        it('should reject zoom > 20', () => {
            const result = validateTileCoordinates(21, 0, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Zoom level must be between 0 and 20');
        });

        it('should reject non-integer zoom', () => {
            const result = validateTileCoordinates(5.5, 0, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Coordinates must be integers');
        });
    });

    describe('Invalid x coordinates', () => {
        it('should reject negative x', () => {
            const result = validateTileCoordinates(5, -1, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('X coordinate must be between');
        });

        it('should reject x beyond max for zoom level', () => {
            // At zoom 3, max is 7
            const result = validateTileCoordinates(3, 8, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('X coordinate must be between');
        });

        it('should reject non-integer x', () => {
            const result = validateTileCoordinates(5, 2.5, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Coordinates must be integers');
        });
    });

    describe('Invalid y coordinates', () => {
        it('should reject negative y', () => {
            const result = validateTileCoordinates(5, 0, -1);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Y coordinate must be between');
        });

        it('should reject y beyond max for zoom level', () => {
            // At zoom 2, max is 3
            const result = validateTileCoordinates(2, 0, 4);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Y coordinate must be between');
        });

        it('should reject non-integer y', () => {
            const result = validateTileCoordinates(5, 0, 3.7);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Coordinates must be integers');
        });
    });

    describe('NaN values', () => {
        it('should reject NaN zoom', () => {
            const result = validateTileCoordinates(NaN, 0, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Coordinates must be valid numbers');
        });

        it('should reject NaN x', () => {
            const result = validateTileCoordinates(5, NaN, 0);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Coordinates must be valid numbers');
        });

        it('should reject NaN y', () => {
            const result = validateTileCoordinates(5, 0, NaN);
            expect(result.valid).toBe(false);
            expect(result.error).toContain('Coordinates must be valid numbers');
        });
    });

    describe('Edge cases', () => {
        it('should validate min coordinates at each zoom', () => {
            for (let z = 0; z <= 10; z++) {
                const result = validateTileCoordinates(z, 0, 0);
                expect(result.valid).toBe(true);
            }
        });

        it('should validate max coordinates at each zoom', () => {
            for (let z = 0; z <= 10; z++) {
                const max = Math.pow(2, z) - 1;
                const result = validateTileCoordinates(z, max, max);
                expect(result.valid).toBe(true);
            }
        });

        it('should reject coordinates just beyond max', () => {
            for (let z = 0; z <= 10; z++) {
                const beyondMax = Math.pow(2, z);
                const result = validateTileCoordinates(z, beyondMax, 0);
                expect(result.valid).toBe(false);
            }
        });
    });

    describe('Real-world coordinates', () => {
        it('should validate Spain center tile at zoom 6', () => {
            // Spain center: approximately z=6, x=31, y=24
            const result = validateTileCoordinates(6, 31, 24);
            expect(result.valid).toBe(true);
        });

        it('should validate common European tiles', () => {
            const europeCoords = [
                { z: 5, x: 16, y: 11 }, // Western Europe
                { z: 6, x: 32, y: 21 }, // Central Europe
                { z: 7, x: 66, y: 43 }  // Southern Europe
            ];

            europeCoords.forEach(({ z, x, y }) => {
                const result = validateTileCoordinates(z, x, y);
                expect(result.valid).toBe(true);
            });
        });
    });
});
