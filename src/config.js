/**
 * Frontend Configuration
 *
 * Centralizes configuration values for the Rain Radar frontend
 */

/**
 * API Configuration
 */
export const API_CONFIG = {
    // Backend API base URL
    baseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
    // Polling interval for new radar frames (milliseconds)
    refreshInterval: 2 * 60 * 1000, // 2 minutes
    // Timeout for API requests
    timeout: 10000 // 10 seconds
};

/**
 * Map Configuration
 */
export const MAP_CONFIG = {
    // Default center coordinates [latitude, longitude]
    defaultCenter: [40.405, -3.711], // Spain
    // Default zoom level
    defaultZoom: 6,
    // Zoom bounds
    minZoom: 3,
    maxZoom: 12,
    // Base map tile URLs
    baseTiles: {
        dark: 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png',
        labels: 'https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png',
        attribution: {
            osm: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
            carto: '&copy; <a href="https://carto.com/">CARTO</a>'
        }
    }
};

/**
 * Radar Animation Configuration
 */
export const ANIMATION_CONFIG = {
    // Available playback speeds (frames per second)
    speeds: [
        { label: '0.5x', value: 0.5, fps: 0.5 },
        { label: '1x', value: 1, fps: 1 },
        { label: '2x', value: 2, fps: 2 },
        { label: '4x', value: 4, fps: 4 }
    ],
    // Default playback speed index
    defaultSpeedIndex: 1, // 1x speed
    // Default opacity for radar layer
    defaultOpacity: 0.7,
    // Minimum and maximum opacity
    opacityRange: { min: 0, max: 1, step: 0.1 }
};

/**
 * Radar Layer Configuration
 */
export const RADAR_CONFIG = {
    // Tile size for radar tiles
    tileSize: 512,
    // Zoom offset for tile layer
    zoomOffset: -1,
    // RainViewer attribution
    attribution: '<a href="https://www.rainviewer.com/" target="_blank">RainViewer</a>',
    // Layer CSS class name
    className: 'radar-tile-layer'
};

/**
 * UI Configuration
 */
export const UI_CONFIG = {
    // Animation transition duration (milliseconds)
    transitionDuration: 150,
    // Loading overlay minimum display time
    minLoadingTime: 500
};
