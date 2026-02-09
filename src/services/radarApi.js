/**
 * Radar API Service
 * 
 * Fetches radar data from backend server with caching
 * Falls back to direct RainViewer API if backend unavailable
 */

const BACKEND_API = '/api';
const RAINVIEWER_API = 'https://api.rainviewer.com/public/weather-maps.json';
const RAINVIEWER_TILE_HOST = 'https://tilecache.rainviewer.com';

// Track if backend is available
let backendAvailable = true;
let lastBackendCheck = 0;
const BACKEND_CHECK_INTERVAL = 60000; // 1 minute

/**
 * Check if backend server is available
 */
async function checkBackend() {
  const now = Date.now();
  if (now - lastBackendCheck < BACKEND_CHECK_INTERVAL) {
    return backendAvailable;
  }

  try {
    const response = await fetch(`${BACKEND_API}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000)
    });
    backendAvailable = response.ok;
    lastBackendCheck = now;
  } catch {
    backendAvailable = false;
    lastBackendCheck = now;
  }

  return backendAvailable;
}

/**
 * Fetch available radar frames
 * Uses backend API if available, falls back to direct RainViewer API
 */
export async function fetchRadarFrames() {
  const useBackend = await checkBackend();

  if (useBackend) {
    try {
      const response = await fetch(`${BACKEND_API}/metadata/frames`);
      if (response.ok) {
        const data = await response.json();
        console.log(`[Radar] Loaded ${data.frames.length} frames from backend (cache: ${data.cacheStats?.hitRate || 'N/A'})`);
        return {
          frames: data.frames,
          generated: data.generated,
          source: 'backend'
        };
      }
    } catch (error) {
      console.warn('[Radar] Backend fetch failed, falling back to direct API:', error.message);
    }
  }

  // Fallback to direct RainViewer API
  console.log('[Radar] Using direct RainViewer API');
  const response = await fetch(RAINVIEWER_API);
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const data = await response.json();
  const frames = [];

  if (data.radar?.past) {
    data.radar.past.forEach(frame => {
      frames.push({
        time: frame.time,
        path: frame.path,
        type: 'past',
        source: 'rainviewer',
        directUrl: `${RAINVIEWER_TILE_HOST}${frame.path}/512/{z}/{x}/{y}/4/1_1.png`
      });
    });
  }

  if (data.radar?.nowcast) {
    data.radar.nowcast.forEach(frame => {
      frames.push({
        time: frame.time,
        path: frame.path,
        type: 'nowcast',
        source: 'rainviewer',
        directUrl: `${RAINVIEWER_TILE_HOST}${frame.path}/512/{z}/{x}/{y}/4/1_1.png`
      });
    });
  }

  frames.sort((a, b) => a.time - b.time);

  return {
    frames,
    generated: data.generated || Date.now(),
    source: 'direct'
  };
}

/**
 * Get tile URL for a frame
 * Returns proxied URL if backend available, direct URL otherwise
 */
export function getTileUrl(frame) {
  if (backendAvailable && frame.tileUrl) {
    return frame.tileUrl;
  }
  return frame.directUrl || `${RAINVIEWER_TILE_HOST}${frame.path}/512/{z}/{x}/{y}/4/1_1.png`;
}

/**
 * Format Unix timestamp to human-readable time
 */
export function formatTime(timestamp, timezone = 'local') {
  const date = new Date(timestamp * 1000);

  const timeOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  };

  const dateOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  };

  if (timezone === 'utc') {
    timeOptions.timeZone = 'UTC';
    dateOptions.timeZone = 'UTC';
  }

  return {
    time: date.toLocaleTimeString('en-GB', timeOptions),
    date: date.toLocaleDateString('en-GB', dateOptions),
    isNowcast: timestamp > Date.now() / 1000
  };
}

/**
 * Get time range labels for the timeline
 */
export function getTimelineLabels(frames) {
  if (!frames || frames.length === 0) return { start: '', end: '' };

  return {
    start: formatTime(frames[0].time).time,
    end: formatTime(frames[frames.length - 1].time).time
  };
}

/**
 * Fetch data source information
 */
export async function fetchDataSources() {
  try {
    const response = await fetch(`${BACKEND_API}/metadata/sources`);
    if (response.ok) {
      return await response.json();
    }
  } catch {
    // Backend unavailable
  }

  return {
    sources: [
      { id: 'rainviewer', name: 'RainViewer', coverage: 'Global', enabled: true }
    ]
  };
}

/**
 * Color scheme definitions for radar legend
 */
export const RADAR_COLORS = [
  { dbz: '5-10', color: '#00c8c8', label: 'Light drizzle' },
  { dbz: '10-20', color: '#00a000', label: 'Light rain' },
  { dbz: '20-30', color: '#00ff00', label: 'Moderate rain' },
  { dbz: '30-40', color: '#ffff00', label: 'Heavy rain' },
  { dbz: '40-50', color: '#ffa500', label: 'Very heavy' },
  { dbz: '50-60', color: '#ff0000', label: 'Intense' },
  { dbz: '60+', color: '#8b0000', label: 'Extreme' }
];
