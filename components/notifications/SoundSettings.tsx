/**
 * SoundSettings Component - D3 Healthcare Design System
 * Sound toggle, volume slider, and test button for notifications
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Switch } from '@/components/ui/Switch';

export interface SoundSettingsProps {
  enabled: boolean;
  volume: number; // 0-100
  onEnabledChange: (enabled: boolean) => void;
  onVolumeChange: (volume: number) => void;
  onTest?: () => void;
  className?: string;
}

export const SoundSettings: React.FC<SoundSettingsProps> = ({
  enabled,
  volume,
  onEnabledChange,
  onVolumeChange,
  onTest,
  className,
}) => {
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value, 10);
    onVolumeChange(newVolume);
  };

  const playTestSound = () => {
    if (onTest) {
      onTest();
    } else {
      // Default test sound using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800; // 800Hz tone
      gainNode.gain.value = (volume / 100) * 0.3; // 30% max volume to avoid being too loud

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2); // 200ms beep
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Sound Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <label className="font-medium text-text-primary">Sound Notifications</label>
          <p className="text-sm text-text-muted mt-0.5">Play alert sounds for critical notifications</p>
        </div>
        <Switch
          checked={enabled}
          onChange={onEnabledChange}
          size="md"
        />
      </div>

      {/* Volume Slider */}
      {enabled && (
        <div className="space-y-2 animate-slide-in-down">
          <div className="flex items-center justify-between">
            <label htmlFor="volume-slider" className="text-sm font-medium text-text-primary">
              Volume
            </label>
            <span className="text-sm text-text-secondary font-medium">{volume}%</span>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Volume Down Icon */}
            <svg className="w-5 h-5 text-text-muted flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
            </svg>

            {/* Slider */}
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="100"
              step="5"
              value={volume}
              onChange={handleVolumeChange}
              className={cn(
                'flex-1 h-2 bg-slate-bg rounded-lg appearance-none cursor-pointer',
                'focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2',
                '[&::-webkit-slider-thumb]:appearance-none',
                '[&::-webkit-slider-thumb]:w-4',
                '[&::-webkit-slider-thumb]:h-4',
                '[&::-webkit-slider-thumb]:rounded-full',
                '[&::-webkit-slider-thumb]:bg-navy',
                '[&::-webkit-slider-thumb]:cursor-pointer',
                '[&::-webkit-slider-thumb]:hover:bg-sky',
                '[&::-webkit-slider-thumb]:transition-colors',
                '[&::-moz-range-thumb]:w-4',
                '[&::-moz-range-thumb]:h-4',
                '[&::-moz-range-thumb]:rounded-full',
                '[&::-moz-range-thumb]:bg-navy',
                '[&::-moz-range-thumb]:border-0',
                '[&::-moz-range-thumb]:cursor-pointer',
                '[&::-moz-range-thumb]:hover:bg-sky',
                '[&::-moz-range-thumb]:transition-colors'
              )}
              style={{
                background: `linear-gradient(to right, #2A4A6B 0%, #2A4A6B ${volume}%, #F1F5F9 ${volume}%, #F1F5F9 100%)`,
              }}
            />

            {/* Volume Up Icon */}
            <svg className="w-5 h-5 text-text-muted flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          </div>

          {/* Test Button */}
          <button
            onClick={playTestSound}
            className={cn(
              'w-full mt-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              'bg-sky-pale text-navy hover:bg-sky hover:text-white',
              'focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2',
              'flex items-center justify-center gap-2'
            )}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
            Test Sound
          </button>
        </div>
      )}
    </div>
  );
};

SoundSettings.displayName = 'SoundSettings';
