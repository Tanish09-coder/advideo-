import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

interface SceneTransitionProps {
  children: React.ReactNode;
  type?: 'slideLeft' | 'fadeScale' | 'wipeUp';
  transitionFrames?: number;
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  type = 'fadeScale',
  transitionFrames = 12,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const enterProgress = interpolate(frame, [0, transitionFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const exitStart = Math.max(transitionFrames, durationInFrames - 8);
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (type === 'slideLeft') {
    const x = interpolate(enterProgress, [0, 1], [1080, 0]);
    return (
      <AbsoluteFill
        style={{
          transform: `translateX(${x}px)`,
          opacity: exitOpacity,
          backgroundColor: COLORS.creamBg,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }

  if (type === 'wipeUp') {
    const y = interpolate(enterProgress, [0, 1], [1920, 0]);
    return (
      <AbsoluteFill
        style={{
          transform: `translateY(${y}px)`,
          opacity: exitOpacity,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }

  const scale = interpolate(enterProgress, [0, 1], [1.04, 1]);
  return (
    <AbsoluteFill
      style={{
        opacity: enterProgress * exitOpacity,
        transform: `scale(${scale})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
