import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { getTileUrl } from '../services/radarApi';
import { MAP_CONFIG, RADAR_CONFIG, UI_CONFIG } from '../config';
import 'leaflet/dist/leaflet.css';

// Radar tile layer component with smooth transitions
function RadarTileLayer({ frame, opacity }) {
    const map = useMap();
    const currentLayerRef = useRef(null);
    const previousLayerRef = useRef(null);

    useEffect(() => {
        if (!frame || !map) return;

        const L = window.L;
        if (!L) return;

        // Get tile URL for this frame
        const tileUrl = getTileUrl(frame);

        // Create new tile layer
        const newLayer = L.tileLayer(tileUrl, {
            opacity: opacity,
            tileSize: RADAR_CONFIG.tileSize,
            zoomOffset: RADAR_CONFIG.zoomOffset,
            maxZoom: MAP_CONFIG.maxZoom,
            minZoom: MAP_CONFIG.minZoom,
            attribution: RADAR_CONFIG.attribution,
            className: RADAR_CONFIG.className
        });

        // Add new layer to map
        newLayer.addTo(map);

        // Fade out and remove previous layer
        if (previousLayerRef.current) {
            const oldLayer = previousLayerRef.current;
            // Short delay to allow overlap for smoother animation
            setTimeout(() => {
                if (map.hasLayer(oldLayer)) {
                    map.removeLayer(oldLayer);
                }
            }, UI_CONFIG.transitionDuration);
        }

        // Shift references
        previousLayerRef.current = currentLayerRef.current;
        currentLayerRef.current = newLayer;

    }, [frame, map]);

    // Update opacity on existing layer
    useEffect(() => {
        if (currentLayerRef.current) {
            currentLayerRef.current.setOpacity(opacity);
        }
    }, [opacity]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (currentLayerRef.current && map) {
                map.removeLayer(currentLayerRef.current);
            }
            if (previousLayerRef.current && map) {
                map.removeLayer(previousLayerRef.current);
            }
        };
    }, [map]);

    return null;
}

// Main map component
export default function RadarMap({ currentFrame, opacity }) {
    const [isMapReady, setIsMapReady] = useState(false);

    return (
        <div className="map-container">
            <MapContainer
                center={MAP_CONFIG.defaultCenter}
                zoom={MAP_CONFIG.defaultZoom}
                zoomControl={true}
                scrollWheelZoom={true}
                doubleClickZoom={true}
                minZoom={MAP_CONFIG.minZoom}
                maxZoom={MAP_CONFIG.maxZoom}
                whenReady={() => setIsMapReady(true)}
            >
                {/* Base map layer - Dark CartoDB tiles */}
                <TileLayer
                    url={MAP_CONFIG.baseTiles.dark}
                    attribution={`${MAP_CONFIG.baseTiles.attribution.osm} ${MAP_CONFIG.baseTiles.attribution.carto}`}
                    maxZoom={20}
                />

                {/* Labels layer on top */}
                <TileLayer
                    url={MAP_CONFIG.baseTiles.labels}
                    maxZoom={20}
                    pane="shadowPane"
                />

                {/* Radar layer */}
                {isMapReady && currentFrame && (
                    <RadarTileLayer frame={currentFrame} opacity={opacity} />
                )}
            </MapContainer>
        </div>
    );
}
