import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../constants/theme';

export interface SubtitleCue {
  id: string;
  speaker: string;
  startSec: number;
  endSec: number;
  text: string;
}

export const Subtitle: React.FC<{cues: SubtitleCue[]; fps: number}> = ({cues, fps}) => {
  const frame = useCurrentFrame();
  const t = frame / fps;

  const active = cues.find((c) => t >= c.startSec && t <= c.endSec);
  if (!active) return null;

  const fadeIn = interpolate(t - active.startSec, [0, 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(active.endSec - t, [0, 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const opacity = Math.min(fadeIn, fadeOut);
  const isSoftDialogue = active.speaker === 'doctor_soft';

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 92,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        opacity,
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: isSoftDialogue ? 'rgba(30, 58, 95, 0.92)' : 'rgba(15, 23, 42, 0.88)',
          border: '2.5px solid rgba(255, 255, 255, 0.22)',
          backdropFilter: 'blur(8px)',
          borderRadius: 24,
          padding: '16px 28px',
          maxWidth: 940,
          textAlign: 'center',
          boxShadow: '0 12px 30px rgba(0,0,0,0.28)',
        }}
      >
        <span
          style={{
            color: '#FFFFFF',
            fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
            fontSize: 32,
            lineHeight: 1.32,
            fontWeight: 700,
            fontStyle: isSoftDialogue ? 'italic' : 'normal',
            letterSpacing: '-0.2px',
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};
