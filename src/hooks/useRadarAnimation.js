import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchRadarFrames } from '../services/radarApi';
import { ANIMATION_CONFIG, API_CONFIG } from '../config';

/**
 * Custom hook for managing radar animation
 * Handles frame loading, playback control, and timeline state
 */
export function useRadarAnimation() {
    const [frames, setFrames] = useState([]);
    const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [speed, setSpeed] = useState(ANIMATION_CONFIG.speeds[ANIMATION_CONFIG.defaultSpeedIndex].value);
    const [opacity, setOpacity] = useState(ANIMATION_CONFIG.defaultOpacity);

    const animationRef = useRef(null);
    const lastFrameTimeRef = useRef(0);

    // Frame interval based on speed (in ms)
    const getFrameInterval = useCallback(() => {
        const baseInterval = 500; // 500ms = 2 frames per second at 1x
        return baseInterval / speed;
    }, [speed]);

    // Load frames on mount and periodically refresh
    useEffect(() => {
        let mounted = true;
        let refreshInterval;

        const loadFrames = async () => {
            try {
                const data = await fetchRadarFrames();
                if (mounted) {
                    setFrames(data.frames);
                    setIsLoading(false);
                    setError(null);

                    // Set initial position to latest historical frame
                    const lastPastIndex = data.frames.findLastIndex(f => f.type === 'past');
                    if (lastPastIndex >= 0) {
                        setCurrentFrameIndex(lastPastIndex);
                    }
                }
            } catch (err) {
                if (mounted) {
                    setError(err.message);
                    setIsLoading(false);
                }
            }
        };

        loadFrames();

        // Refresh frames at configured interval
        refreshInterval = setInterval(loadFrames, API_CONFIG.refreshInterval);

        return () => {
            mounted = false;
            clearInterval(refreshInterval);
        };
    }, []);

    // Animation loop
    useEffect(() => {
        if (!isPlaying || frames.length === 0) {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
                animationRef.current = null;
            }
            return;
        }

        const animate = (timestamp) => {
            if (!lastFrameTimeRef.current) {
                lastFrameTimeRef.current = timestamp;
            }

            const elapsed = timestamp - lastFrameTimeRef.current;
            const interval = getFrameInterval();

            if (elapsed >= interval) {
                setCurrentFrameIndex(prev => {
                    const next = prev + 1;
                    if (next >= frames.length) {
                        return 0; // Loop back to start
                    }
                    return next;
                });
                lastFrameTimeRef.current = timestamp;
            }

            animationRef.current = requestAnimationFrame(animate);
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
                animationRef.current = null;
            }
        };
    }, [isPlaying, frames.length, getFrameInterval]);

    // Playback controls
    const play = useCallback(() => {
        lastFrameTimeRef.current = 0;
        setIsPlaying(true);
    }, []);

    const pause = useCallback(() => {
        setIsPlaying(false);
    }, []);

    const togglePlay = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }, [isPlaying, play, pause]);

    const stepForward = useCallback(() => {
        setIsPlaying(false);
        setCurrentFrameIndex(prev =>
            prev < frames.length - 1 ? prev + 1 : prev
        );
    }, [frames.length]);

    const stepBackward = useCallback(() => {
        setIsPlaying(false);
        setCurrentFrameIndex(prev =>
            prev > 0 ? prev - 1 : prev
        );
    }, []);

    const jumpToStart = useCallback(() => {
        setIsPlaying(false);
        setCurrentFrameIndex(0);
    }, []);

    const jumpToEnd = useCallback(() => {
        setIsPlaying(false);
        setCurrentFrameIndex(frames.length - 1);
    }, [frames.length]);

    const goToFrame = useCallback((index) => {
        setIsPlaying(false);
        setCurrentFrameIndex(Math.max(0, Math.min(index, frames.length - 1)));
    }, [frames.length]);

    const goToProgress = useCallback((progress) => {
        const index = Math.round(progress * (frames.length - 1));
        goToFrame(index);
    }, [frames.length, goToFrame]);

    const changeSpeed = useCallback((newSpeed) => {
        setSpeed(newSpeed);
    }, []);

    const changeOpacity = useCallback((newOpacity) => {
        setOpacity(newOpacity);
    }, []);

    // Current frame data
    const currentFrame = frames[currentFrameIndex] || null;
    const progress = frames.length > 0 ? currentFrameIndex / (frames.length - 1) : 0;

    return {
        // State
        frames,
        currentFrame,
        currentFrameIndex,
        isPlaying,
        isLoading,
        error,
        speed,
        opacity,
        progress,

        // Controls
        play,
        pause,
        togglePlay,
        stepForward,
        stepBackward,
        jumpToStart,
        jumpToEnd,
        goToFrame,
        goToProgress,
        changeSpeed,
        changeOpacity
    };
}
