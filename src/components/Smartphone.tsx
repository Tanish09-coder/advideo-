import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

export const Smartphone: React.FC<{
  children: React.ReactNode;
  width?: number;
  height?: number;
  entranceDelay?: number;
  tiltDeg?: number;
  glowColor?: string;
}> = ({
  children,
  width = 450,
  height = 810,
  entranceDelay = 0,
  tiltDeg = 0,
  glowColor = COLORS.brandGreen,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const localF = Math.max(0, frame - entranceDelay);
  const pop = spring({frame: localF, fps, config: {damping: 13, stiffness: 130}});
  const yOffset = interpolate(pop, [0, 1], [100, 0]);

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        transform: `translateY(${yOffset}px) scale(${pop}) rotate(${tiltDeg}deg)`,
        transformOrigin: 'center center',
        filter: 'drop-shadow(0 24px 40px rgba(15, 23, 42, 0.24))',
      }}
    >
      <div style={{position: 'absolute', inset: -14, borderRadius: 56, background: `radial-gradient(circle, ${glowColor}33 0%, transparent 72%)`}} />
      <div style={{width: '100%', height: '100%', borderRadius: 48, background: '#1E293B', border: `5px solid ${COLORS.ink}`, padding: 14, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', top: 22, left: '50%', transform: 'translateX(-50%)', width: 112, height: 24, borderRadius: 14, background: '#0F172A', zIndex: 20}} />
        <div style={{width: '100%', height: '100%', borderRadius: 36, background: '#FFFFFF', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column'}}>
          <div style={{height: 44, padding: '10px 22px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 15, fontWeight: 700, color: '#0F172A', flexShrink: 0}}>
            <span>9:41</span>
            <div style={{width: 18, height: 10, border: '2px solid currentColor', borderRadius: 3, padding: 1}}>
              <div style={{width: '80%', height: '100%', background: 'currentColor', borderRadius: 1}} />
            </div>
          </div>
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>{children}</div>
        </div>
      </div>
    </div>
  );
};
