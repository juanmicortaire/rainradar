/**
 * AEMET Data Fetcher
 * 
 * Fetches high-resolution radar data from AEMET OpenData API
 * https://opendata.aemet.es/
 * 
 * Note: Requires API key from AEMET (free registration)
 */

import { config } from '../config/index.js';

const { aemet } = config;

/**
 * Fetch radar image from AEMET for a specific radar station
 * @param {string} radarId - Radar station ID (e.g., 'ma' for Madrid)
 * @param {string} product - Product type ('reflectivity', 'echotop', 'precip1h', 'precip6h')
 */
export async function fetchAemetRadar(radarId, product = 'reflectivity') {
    if (!aemet.enabled) {
        console.warn('AEMET API key not configured');
        return null;
    }

    const endpoint = `/radar/regional/${radarId}`;

    const response = await fetch(`${aemet.apiUrl}${endpoint}`, {
        headers: {
            'api_key': aemet.apiKey,
            'Accept': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`AEMET API error: ${response.status}`);
    }

    const data = await response.json();

    // AEMET returns a URL to the actual data
    if (data.datos) {
        const dataResponse = await fetch(data.datos, {
            headers: {
                'api_key': aemet.apiKey
            }
        });

        if (!dataResponse.ok) {
            throw new Error(`AEMET data fetch error: ${dataResponse.status}`);
        }

        return await dataResponse.arrayBuffer();
    }

    return null;
}

/**
 * Fetch national radar composite from AEMET
 */
export async function fetchAemetNationalComposite() {
    if (!aemet.enabled) {
        return null;
    }

    const response = await fetch(`${aemet.apiUrl}/radar/nacional`, {
        headers: {
            'api_key': aemet.apiKey,
            'Accept': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`AEMET API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.datos) {
        const dataResponse = await fetch(data.datos, {
            headers: {
                'api_key': aemet.apiKey
            }
        });

        if (!dataResponse.ok) {
            throw new Error(`AEMET data fetch error: ${dataResponse.status}`);
        }

        return await dataResponse.arrayBuffer();
    }

    return null;
}

/**
 * Get available AEMET radar data (placeholder for future implementation)
 */
export async function fetchAemetData() {
    if (!aemet.enabled) {
        return {
            enabled: false,
            message: 'AEMET API key not configured. Set AEMET_API_KEY environment variable.'
        };
    }

    return {
        enabled: true,
        radars: aemet.radars
    };
}

/**
 * List available AEMET radar stations
 */
export function getAemetRadarStations() {
    return aemet.radars;
}
