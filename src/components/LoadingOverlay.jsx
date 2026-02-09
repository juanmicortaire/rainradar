export default function LoadingOverlay({ message = 'Loading radar data...' }) {
    return (
        <div className="loading-overlay">
            <div className="loading-spinner" />
            <div className="loading-text">{message}</div>
        </div>
    );
}
