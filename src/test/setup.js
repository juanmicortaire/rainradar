/**
 * Vitest Setup File
 *
 * Runs before all test files
 */

import '@testing-library/jest-dom';

// Mock window.L (Leaflet) for tests
global.window.L = {
    tileLayer: vi.fn(() => ({
        addTo: vi.fn(),
        setOpacity: vi.fn(),
        remove: vi.fn()
    })),
    map: vi.fn()
};
