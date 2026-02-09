/**
 * RainViewer Data Fetcher
 * 
 * Fetches radar data from RainViewer API
 * https://www.rainviewer.com/api.html
 */

import { config } from '../config/index.js';

const { rainviewer } = config;

/**
 * Fetch available radar frames from RainViewer
 */
export async function fetchRainviewerFrames() {
    const response = await fetch(rainviewer.apiUrl);

    if (!response.ok) {
        throw new Error(`RainViewer API error: ${response.status}`);
    }

    const data = await response.json();

    // Process frames
    const frames = [];

    // Past frames (historical)
    if (data.radar?.past) {
        data.radar.past.forEach(frame => {
            frames.push({
                time: frame.time,
                path: frame.path,
                type: 'past',
                source: 'rainviewer'
            });
        });
    }

    // Nowcast frames (forecast)
    if (data.radar?.nowcast) {
        data.radar.nowcast.forEach(frame => {
            frames.push({
                time: frame.time,
                path: frame.path,
                type: 'nowcast',
                source: 'rainviewer'
            });
        });
    }

    // Sort by time
    frames.sort((a, b) => a.time - b.time);

    return {
        frames,
        generated: data.generated || Date.now(),
        host: rainviewer.tileHost
    };
}

/**
 * Fetch a single radar tile from RainViewer
 */
export async function fetchRainviewerTile(path, z, x, y) {
    const url = `${rainviewer.tileHost}${path}/${rainviewer.tileSize}/${z}/${x}/${y}/${rainviewer.colorScheme}/${rainviewer.smooth}_${rainviewer.snow}.png`;

    const response = await fetch(url);

    if (!response.ok) {
        if (response.status === 404) {
            // No data for this tile (ocean, etc.)
            return null;
        }
        throw new Error(`Tile fetch error: ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    return Buffer.from(buffer);
}

/**
 * Get tile URL template for a frame
 */
export function getRainviewerTileUrl(path) {
    return `${rainviewer.tileHost}${path}/${rainviewer.tileSize}/{z}/{x}/{y}/${rainviewer.colorScheme}/${rainviewer.smooth}_${rainviewer.snow}.png`;
}
