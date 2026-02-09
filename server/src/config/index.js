/**
 * Server Configuration
 */

export const config = {
    // Server
    port: process.env.PORT || 3002,
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

    // Cache settings
    cache: {
        // Tile cache TTL (30 minutes)
        tileTTL: 30 * 60,
        // Metadata cache TTL (2 minutes)
        metadataTTL: 2 * 60,
        // Maximum cached tiles
        maxTiles: 5000,
        // Check period for expired entries (5 minutes)
        checkPeriod: 5 * 60
    },

    // RainViewer API
    rainviewer: {
        apiUrl: 'https://api.rainviewer.com/public/weather-maps.json',
        tileHost: 'https://tilecache.rainviewer.com',
        tileSize: 512,
        colorScheme: 4, // Universal blue
        smooth: 1,
        snow: 1
    },

    // AEMET API (Spain)
    aemet: {
        apiUrl: 'https://opendata.aemet.es/opendata/api',
        apiKey: process.env.AEMET_API_KEY || '',
        enabled: !!process.env.AEMET_API_KEY,
        // Spanish radar stations
        radars: [
            { id: 'cc', name: 'Cáceres', lat: 39.47, lon: -6.33 },
            { id: 'ma', name: 'Madrid', lat: 40.45, lon: -3.71 },
            { id: 'ml', name: 'Málaga', lat: 36.77, lon: -4.48 },
            { id: 'mu', name: 'Murcia', lat: 38.01, lon: -1.17 },
            { id: 'pm', name: 'Palma', lat: 39.55, lon: 2.73 },
            { id: 'se', name: 'Sevilla', lat: 37.38, lon: -5.88 },
            { id: 'ss', name: 'San Sebastián', lat: 43.31, lon: -1.87 },
            { id: 'va', name: 'Valencia', lat: 39.47, lon: -0.47 },
            { id: 'vd', name: 'Valladolid', lat: 41.65, lon: -4.70 },
            { id: 'za', name: 'Zaragoza', lat: 41.65, lon: -0.88 },
            { id: 'co', name: 'A Coruña', lat: 43.37, lon: -8.42 },
            { id: 'ba', name: 'Barcelona', lat: 41.41, lon: 2.12 }
        ]
    },

    // Tile compositor settings
    compositor: {
        // Priority: higher number = higher priority
        sourcePriority: {
            aemet: 10,   // Highest priority (best resolution for Spain)
            rainviewer: 5  // Base global coverage
        },
        // Blend radius for source boundaries (pixels)
        blendRadius: 20
    },

    // Map settings
    map: {
        // Default center coordinates [latitude, longitude]
        defaultCenter: [40.405, -3.711], // Spain
        // Default zoom level
        defaultZoom: 6,
        // Zoom bounds
        minZoom: 3,
        maxZoom: 12,
        // Prefetch tile coordinates for common area
        prefetchTile: { z: 6, x: 31, y: 24 }, // Approximate Spain center tile
        // Base map tile URLs
        baseTiles: {
            dark: 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png',
            labels: 'https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png'
        }
    }
};
