/**
 * Rain Radar Backend Server
 * 
 * Provides:
 * - Tile caching for faster delivery
 * - Multi-source radar data aggregation
 * - Scheduled data fetching
 * - API proxy with rate limiting protection
 */

import express from 'express';
import cors from 'cors';
import cron from 'node-cron';

import { router as tilesRouter } from './routes/tiles.js';
import { router as metadataRouter } from './routes/metadata.js';
import { initializeCache, prefetchRadarData } from './services/cacheManager.js';
import { config } from './config/index.js';

const app = express();

// Trust proxy - required for rate limiting to work correctly behind reverse proxies
app.set('trust proxy', 1);

// Middleware
app.use(cors({
    origin: config.corsOrigin,
    methods: ['GET'],
    credentials: true
}));

app.use(express.json());

// Request logging
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        if (duration > 1000) {
            console.log(`[SLOW] ${req.method} ${req.path} - ${duration}ms`);
        }
    });
    next();
});

// Routes
app.use('/api/tiles', tilesRouter);
app.use('/api/metadata', metadataRouter);

// Health check
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Error handling
app.use((err, _req, res, _next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Initialize and start
async function start() {
    try {
        // Initialize cache
        await initializeCache();
        console.log('✓ Cache initialized');

        // Initial data fetch
        await prefetchRadarData();
        console.log('✓ Initial radar data prefetched');

        // Schedule periodic data fetching (every 5 minutes)
        cron.schedule('*/5 * * * *', async () => {
            console.log('[CRON] Fetching new radar data...');
            await prefetchRadarData();
        });
        console.log('✓ Scheduled data fetching enabled (every 5 min)');

        // Start server
        app.listen(config.port, () => {
            console.log(`\n🌧️  Rain Radar Server running on http://localhost:${config.port}`);
            console.log(`   Health: http://localhost:${config.port}/api/health`);
            console.log(`   Metadata: http://localhost:${config.port}/api/metadata/frames\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

start();
