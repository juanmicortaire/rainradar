import { useCallback, useRef } from 'react';
import { formatTime, getTimelineLabels } from '../services/radarApi';

// Icons as SVG components
const PlayIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5v14l11-7z" />
    </svg>
);

const PauseIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
);

const StepBackIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
    </svg>
);

const StepForwardIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
    </svg>
);

const SkipBackIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6zM2 6h2v12H2z" />
    </svg>
);

const SkipForwardIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6-8.5-6zM20 6h2v12h-2z" />
    </svg>
);

export default function Timeline({
    frames,
    currentFrameIndex,
    isPlaying,
    speed,
    onTogglePlay,
    onStepForward,
    onStepBackward,
    onJumpToStart,
    onJumpToEnd,
    onSeek,
    onSpeedChange
}) {
    const sliderRef = useRef(null);

    // Get current frame info
    const currentFrame = frames[currentFrameIndex];
    const { time, date, isNowcast } = currentFrame
        ? formatTime(currentFrame.time)
        : { time: '--:--', date: '', isNowcast: false };

    // Timeline labels
    const labels = getTimelineLabels(frames);

    // Progress calculation
    const progress = frames.length > 1
        ? (currentFrameIndex / (frames.length - 1)) * 100
        : 0;

    // Handle slider click/drag
    const handleSliderClick = useCallback((e) => {
        if (!sliderRef.current || frames.length === 0) return;

        const rect = sliderRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, x / rect.width));
        onSeek(percentage);
    }, [frames.length, onSeek]);

    // Handle slider drag
    const handleSliderDrag = useCallback((e) => {
        if (e.buttons !== 1) return; // Only left mouse button
        handleSliderClick(e);
    }, [handleSliderClick]);

    return (
        <div className="timeline-panel slide-up">
            <div className="timeline-content">
                {/* Top row: controls, time display, speed */}
                <div className="timeline-top">
                    {/* Playback controls */}
                    <div className="playback-controls">
                        <button
                            className="control-btn"
                            onClick={onJumpToStart}
                            title="Jump to start"
                            disabled={currentFrameIndex === 0}
                        >
                            <SkipBackIcon />
                        </button>
                        <button
                            className="control-btn"
                            onClick={onStepBackward}
                            title="Previous frame"
                            disabled={currentFrameIndex === 0}
                        >
                            <StepBackIcon />
                        </button>
                        <button
                            className="control-btn play-btn"
                            onClick={onTogglePlay}
                            title={isPlaying ? 'Pause' : 'Play'}
                        >
                            {isPlaying ? <PauseIcon /> : <PlayIcon />}
                        </button>
                        <button
                            className="control-btn"
                            onClick={onStepForward}
                            title="Next frame"
                            disabled={currentFrameIndex >= frames.length - 1}
                        >
                            <StepForwardIcon />
                        </button>
                        <button
                            className="control-btn"
                            onClick={onJumpToEnd}
                            title="Jump to end"
                            disabled={currentFrameIndex >= frames.length - 1}
                        >
                            <SkipForwardIcon />
                        </button>
                    </div>

                    {/* Time display */}
                    <div className="time-display">
                        <div className="time-current">
                            {time}
                            {isNowcast && <span style={{
                                marginLeft: '8px',
                                fontSize: '0.75rem',
                                color: 'var(--warning)',
                                fontWeight: 500
                            }}>FORECAST</span>}
                        </div>
                        <div className="time-date">{date}</div>
                    </div>

                    {/* Speed controls */}
                    <div className="speed-controls">
                        <span className="speed-label">Speed:</span>
                        <select
                            className="speed-select"
                            value={speed}
                            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
                        >
                            <option value={0.5}>0.5x</option>
                            <option value={1}>1x</option>
                            <option value={2}>2x</option>
                            <option value={3}>3x</option>
                        </select>
                    </div>
                </div>

                {/* Timeline slider */}
                <div className="timeline-slider-container">
                    <div
                        className="timeline-slider"
                        ref={sliderRef}
                        onClick={handleSliderClick}
                        onMouseMove={handleSliderDrag}
                    >
                        <div
                            className="timeline-progress"
                            style={{ width: `${progress}%` }}
                        />
                        <div
                            className="timeline-thumb"
                            style={{ left: `${progress}%` }}
                        />
                    </div>
                    <div className="timeline-labels">
                        <span>{labels.start}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            {frames.length > 0 ? `${frames.length} frames` : ''}
                        </span>
                        <span>{labels.end}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
