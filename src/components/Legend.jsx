import { RADAR_COLORS } from '../services/radarApi';

export default function Legend() {
    return (
        <div className="legend-panel fade-in">
            <div className="legend-title">Precipitation</div>
            <div className="legend-scale">
                {RADAR_COLORS.map((item, index) => (
                    <div key={index} className="legend-item">
                        <div
                            className="legend-color"
                            style={{ backgroundColor: item.color }}
                        />
                        <span>{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
