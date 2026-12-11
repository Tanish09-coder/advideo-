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

interface SubtitleProps {
  cues: SubtitleCue[];
  fps: number;
}

const SPEAKER_COLORS: Record<string, {label: string; bg: string}> = {
  narrator: {label: 'Narrator', bg: COLORS.brandBlue},
  riya: {label: 'Riya', bg: '#F1685A'},
  priya: {label: 'Priya', bg: '#E5A335'},
  jiya: {label: 'Jiya', bg: '#7C5CBA'},
  bill_patient: {label: 'Patient', bg: '#268CAE'},
  doctor: {label: 'Doctor', bg: COLORS.brandGreen},
};

export const Subtitle: React.FC<SubtitleProps> = ({cues, fps}) => {
  const frame = useCurrentFrame();
  const t = frame / fps;

  const active = cues.find((c) => t >= c.startSec && t <= c.endSec);
  if (!active) return null;

  // Clean display text: strip redundant speaker prefix like 'Riya: "..."' since we show a crisp speaker badge
  let displayText = active.text;
  const prefixMatch = displayText.match(/^(Riya|Priya|Jiya|Doctor|Patient):\s*"(.*)"$/);
  if (prefixMatch) {
    displayText = `"${prefixMatch[2]}"`;
  }

  const fadeIn = interpolate(t - active.startSec, [0, 0.14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(active.endSec - t, [0, 0.14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);

  const speakerInfo = SPEAKER_COLORS[active.speaker] || SPEAKER_COLORS.narrator;
  const showSpeakerPill = active.speaker !== 'narrator';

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
      {showSpeakerPill && (
        <div
          style={{
            background: speakerInfo.bg,
            color: '#FFFFFF',
            fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
            fontSize: 22,
            fontWeight: 800,
            padding: '4px 18px',
            borderRadius: 999,
            marginBottom: -10,
            zIndex: 2,
            border: `3px solid ${COLORS.ink}`,
            boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
          }}
        >
          {speakerInfo.label}
        </div>
      )}

      <div
        style={{
          background: 'rgba(15, 23, 42, 0.88)',
          border: '2.5px solid rgba(255, 255, 255, 0.22)',
          backdropFilter: 'blur(8px)',
          borderRadius: 24,
          padding: showSpeakerPill ? '20px 28px 16px' : '16px 28px',
          maxWidth: 940,
          textAlign: 'center',
          boxShadow: '0 12px 30px rgba(0,0,0,0.28)',
        }}
      >
        <span
          style={{
            color: '#FFFFFF',
            fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
            fontSize: 34,
            lineHeight: 1.32,
            fontWeight: 700,
            letterSpacing: '-0.2px',
          }}
        >
          {displayText}
        </span>
      </div>
    </div>
  );
};
