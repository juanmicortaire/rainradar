import { useRadarAnimation } from './hooks/useRadarAnimation';
import RadarMap from './components/RadarMap';
import Timeline from './components/Timeline';
import Legend from './components/Legend';
import Header from './components/Header';
import LoadingOverlay from './components/LoadingOverlay';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

function App() {
  const {
    frames,
    currentFrame,
    currentFrameIndex,
    isPlaying,
    isLoading,
    error,
    speed,
    opacity,
    togglePlay,
    stepForward,
    stepBackward,
    jumpToStart,
    jumpToEnd,
    goToProgress,
    changeSpeed,
    changeOpacity
  } = useRadarAnimation();

  return (
    <div className="app">
      {/* Header with opacity control */}
      <Header
        opacity={opacity}
        onOpacityChange={changeOpacity}
      />

      {/* Map with radar overlay */}
      <ErrorBoundary
        fallback={
          <div style={{
            width: '100%',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-primary)'
          }}>
            <div style={{
              textAlign: 'center',
              padding: 'var(--space-lg)',
              backgroundColor: 'var(--bg-card)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--error)'
            }}>
              <h3 style={{ color: 'var(--error)', marginBottom: 'var(--space-sm)' }}>
                Map Rendering Error
              </h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Failed to load the map. Please refresh the page.
              </p>
              <button
                onClick={() => window.location.reload()}
                style={{
                  marginTop: 'var(--space-md)',
                  padding: '8px 16px',
                  background: 'var(--accent-primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer'
                }}
              >
                Reload
              </button>
            </div>
          </div>
        }
      >
        <RadarMap
          currentFrame={currentFrame}
          opacity={opacity}
        />
      </ErrorBoundary>

      {/* Legend */}
      {!isLoading && <Legend />}

      {/* Timeline controls */}
      {!isLoading && (
        <Timeline
          frames={frames}
          currentFrameIndex={currentFrameIndex}
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={togglePlay}
          onStepForward={stepForward}
          onStepBackward={stepBackward}
          onJumpToStart={jumpToStart}
          onJumpToEnd={jumpToEnd}
          onSeek={goToProgress}
          onSpeedChange={changeSpeed}
        />
      )}

      {/* Loading state */}
      {isLoading && <LoadingOverlay />}

      {/* Error state */}
      {error && !isLoading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'var(--bg-card)',
          padding: 'var(--space-lg)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
          zIndex: 2000,
          border: '1px solid var(--error)'
        }}>
          <h3 style={{ color: 'var(--error)', marginBottom: 'var(--space-sm)' }}>
            Error Loading Radar Data
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 'var(--space-md)',
              padding: '8px 16px',
              background: 'var(--accent-primary)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
