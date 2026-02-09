/**
 * Tests for useRadarAnimation Hook
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRadarAnimation } from './useRadarAnimation';
import * as radarApi from '../services/radarApi';

// Mock the radarApi module
vi.mock('../services/radarApi', () => ({
    fetchRadarFrames: vi.fn()
}));

// Mock RAF for animation testing
let rafCallbacks = [];
global.requestAnimationFrame = vi.fn((cb) => {
    rafCallbacks.push(cb);
    return rafCallbacks.length;
});
global.cancelAnimationFrame = vi.fn((id) => {
    rafCallbacks = rafCallbacks.filter((_, i) => i + 1 !== id);
});

describe('useRadarAnimation', () => {
    const mockFrames = {
        frames: [
            { time: 1000, path: '/path1', type: 'past', source: 'rainviewer' },
            { time: 2000, path: '/path2', type: 'past', source: 'rainviewer' },
            { time: 3000, path: '/path3', type: 'past', source: 'rainviewer' },
            { time: 4000, path: '/path4', type: 'nowcast', source: 'rainviewer' },
            { time: 5000, path: '/path5', type: 'nowcast', source: 'rainviewer' }
        ],
        generated: Date.now()
    };

    beforeEach(() => {
        vi.clearAllMocks();
        rafCallbacks = [];
        radarApi.fetchRadarFrames.mockResolvedValue(mockFrames);
    });

    afterEach(() => {
        vi.clearAllTimers();
    });

    it('should initialize with loading state', () => {
        const { result } = renderHook(() => useRadarAnimation());

        expect(result.current.isLoading).toBe(true);
        expect(result.current.frames).toEqual([]);
        expect(result.current.currentFrame).toBe(null);
    });

    it('should load frames on mount', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.frames).toEqual(mockFrames.frames);
        expect(radarApi.fetchRadarFrames).toHaveBeenCalledTimes(1);
    });

    it('should set initial position to last past frame', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        // Last past frame is at index 2 (time: 3000)
        expect(result.current.currentFrameIndex).toBe(2);
        expect(result.current.currentFrame).toEqual(mockFrames.frames[2]);
    });

    it('should handle fetch errors', async () => {
        const error = new Error('Failed to fetch');
        radarApi.fetchRadarFrames.mockRejectedValueOnce(error);

        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.error).toBe('Failed to fetch');
        expect(result.current.frames).toEqual([]);
    });

    it('should toggle playback', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.isPlaying).toBe(false);

        act(() => {
            result.current.togglePlay();
        });

        expect(result.current.isPlaying).toBe(true);

        act(() => {
            result.current.togglePlay();
        });

        expect(result.current.isPlaying).toBe(false);
    });

    it('should step forward through frames', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        const initialIndex = result.current.currentFrameIndex;

        act(() => {
            result.current.stepForward();
        });

        expect(result.current.currentFrameIndex).toBe(initialIndex + 1);
        expect(result.current.isPlaying).toBe(false);
    });

    it('should step backward through frames', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        // Move forward first
        act(() => {
            result.current.stepForward();
        });

        const currentIndex = result.current.currentFrameIndex;

        act(() => {
            result.current.stepBackward();
        });

        expect(result.current.currentFrameIndex).toBe(currentIndex - 1);
        expect(result.current.isPlaying).toBe(false);
    });

    it('should not step backward beyond first frame', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        // Jump to start
        act(() => {
            result.current.jumpToStart();
        });

        expect(result.current.currentFrameIndex).toBe(0);

        // Try to step backward
        act(() => {
            result.current.stepBackward();
        });

        expect(result.current.currentFrameIndex).toBe(0);
    });

    it('should not step forward beyond last frame', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        // Jump to end
        act(() => {
            result.current.jumpToEnd();
        });

        const lastIndex = mockFrames.frames.length - 1;
        expect(result.current.currentFrameIndex).toBe(lastIndex);

        // Try to step forward
        act(() => {
            result.current.stepForward();
        });

        expect(result.current.currentFrameIndex).toBe(lastIndex);
    });

    it('should jump to start', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        act(() => {
            result.current.jumpToStart();
        });

        expect(result.current.currentFrameIndex).toBe(0);
        expect(result.current.isPlaying).toBe(false);
    });

    it('should jump to end', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        act(() => {
            result.current.jumpToEnd();
        });

        expect(result.current.currentFrameIndex).toBe(mockFrames.frames.length - 1);
        expect(result.current.isPlaying).toBe(false);
    });

    it('should seek to specific progress', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        // Seek to 50% progress
        act(() => {
            result.current.goToProgress(0.5);
        });

        const expectedIndex = Math.round(0.5 * (mockFrames.frames.length - 1));
        expect(result.current.currentFrameIndex).toBe(expectedIndex);
        expect(result.current.isPlaying).toBe(false);
    });

    it('should change speed', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.speed).toBe(1); // Default speed

        act(() => {
            result.current.changeSpeed(2);
        });

        expect(result.current.speed).toBe(2);
    });

    it('should change opacity', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(result.current.opacity).toBe(0.7); // Default opacity

        act(() => {
            result.current.changeOpacity(0.5);
        });

        expect(result.current.opacity).toBe(0.5);
    });

    it('should calculate correct progress', async () => {
        const { result } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        // At index 2 out of 5 frames (0-4)
        // Progress should be 2/4 = 0.5
        expect(result.current.currentFrameIndex).toBe(2);
        expect(result.current.progress).toBe(0.5);
    });

    it('should cleanup on unmount', async () => {
        const { result, unmount } = renderHook(() => useRadarAnimation());

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        act(() => {
            result.current.play();
        });

        expect(result.current.isPlaying).toBe(true);

        unmount();

        // Verify RAF was cancelled
        expect(global.cancelAnimationFrame).toHaveBeenCalled();
    });
});
