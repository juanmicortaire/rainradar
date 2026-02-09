export default function Header({ opacity, onOpacityChange }) {
    return (
        <header className="header">
            <div className="logo">
                <div className="logo-icon">🌧️</div>
                <span className="logo-text">Rain Radar</span>
            </div>

            <div className="header-actions">
                <div className="opacity-control" style={{
                    position: 'relative',
                    background: 'var(--bg-card)',
                    borderRadius: 'var(--radius-md)',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    border: '1px solid rgba(255,255,255,0.08)'
                }}>
                    <label className="opacity-label" style={{ margin: 0 }}>
                        Opacity
                    </label>
                    <input
                        type="range"
                        className="opacity-slider"
                        min="0"
                        max="1"
                        step="0.1"
                        value={opacity}
                        onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
                    />
                    <span style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                        minWidth: '36px'
                    }}>
                        {Math.round(opacity * 100)}%
                    </span>
                </div>
            </div>
        </header>
    );
}
