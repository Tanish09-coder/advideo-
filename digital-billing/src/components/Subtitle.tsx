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

  let displayText = active.text;
  const prefixMatch = displayText.match(/^Patient:\s*"(.*)"$/);
  const showPatientPill = Boolean(prefixMatch);
  if (prefixMatch) displayText = `"${prefixMatch[1]}"`;

  const fadeIn = interpolate(t - active.startSec, [0, 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(active.endSec - t, [0, 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div style={{position: 'absolute', bottom: 96, left: 48, right: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none', opacity, zIndex: 100}}>
      {showPatientPill && (
        <div style={{background: '#F1685A', color: '#FFFFFF', fontFamily: 'Poppins, sans-serif', fontSize: 22, fontWeight: 800, padding: '4px 18px', borderRadius: 999, marginBottom: -10, zIndex: 2, border: `3px solid ${COLORS.ink}`}}>
          Patient
        </div>
      )}
      <div style={{background: 'rgba(15, 23, 42, 0.88)', border: '2.5px solid rgba(255, 255, 255, 0.22)', borderRadius: 24, padding: showPatientPill ? '20px 28px 16px' : '16px 28px', maxWidth: 920, textAlign: 'center', boxShadow: '0 12px 30px rgba(0,0,0,0.28)'}}>
        <span style={{color: '#FFFFFF', fontFamily: 'Poppins, sans-serif', fontSize: 34, lineHeight: 1.32, fontWeight: 700}}>
          {displayText}
        </span>
      </div>
    </div>
  );
};
