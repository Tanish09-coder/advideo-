import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SurePlusGradientBg} from '../assets/backgrounds/CartoonBackgrounds';
import {SurePlusLogo} from '../components/SurePlusLogo';
import {COLORS} from '../constants/theme';

export const Scene07BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: {damping: 13, stiffness: 120},
  });

  const sloganPop = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: {damping: 14, stiffness: 130},
  });

  const subPop = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: {damping: 14, stiffness: 130},
  });

  const ctaPop = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: {damping: 10, stiffness: 150},
  });

  const pulse = 1 + Math.sin(frame * 0.18) * 0.035;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <SurePlusGradientBg soft />

      {/* Decorative Top Blue Arc */}
      <svg width="1080" height="420" viewBox="0 0 1080 420" style={{position: 'absolute', top: 0, left: 0}}>
        <path
          d="M0 0 H1080 V180 Q540 310 0 180 Z"
          fill={COLORS.brandBlue}
          opacity="0.1"
        />
      </svg>

      {/* Main Centered Brand Card */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 56px 260px',
          fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
        }}
      >
        {/* White Brand Emblem Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 42,
            border: `4px solid ${COLORS.brandCyan}44`,
            padding: '54px 48px',
            boxShadow: '0 24px 60px rgba(0, 114, 188, 0.16)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `scale(${cardPop})`,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <SurePlusLogo scale={1.25} animate delayFrames={8} />

          <div
            style={{
              marginTop: 28,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 3,
              color: COLORS.brandNavy,
              opacity: sloganPop,
            }}
          >
            SURE+
          </div>

          <div
            style={{
              marginTop: 14,
              fontSize: 40,
              fontWeight: 900,
              color: COLORS.brandBlue,
              textAlign: 'center',
              lineHeight: 1.22,
              opacity: sloganPop,
              transform: `translateY(${interpolate(sloganPop, [0, 1], [24, 0])}px)`,
            }}
          >
            NEVER LOSE TOUCH WITH YOUR PATIENTS.
          </div>

          <div
            style={{
              marginTop: 26,
              height: 4,
              width: 180,
              borderRadius: 4,
              background: `linear-gradient(90deg, ${COLORS.brandCyan}, ${COLORS.brandGreen})`,
              opacity: subPop,
            }}
          />

          <div
            style={{
              marginTop: 26,
              fontSize: 31,
              fontWeight: 700,
              color: COLORS.inkSoft,
              textAlign: 'center',
              lineHeight: 1.4,
              opacity: subPop,
              transform: `translateY(${interpolate(subPop, [0, 1], [20, 0])}px)`,
            }}
          >
            Smarter Clinic Management.
            <br />
            Better Patient Experience.
          </div>

          {/* CTA Button */}
          <div
            style={{
              marginTop: 44,
              transform: `scale(${ctaPop * pulse})`,
              background: `linear-gradient(135deg, ${COLORS.brandCyan}, ${COLORS.brandBlue})`,
              color: '#FFFFFF',
              fontSize: 36,
              fontWeight: 800,
              padding: '24px 56px',
              borderRadius: 999,
              border: `4px solid ${COLORS.ink}`,
              boxShadow: '0 14px 30px rgba(0, 114, 188, 0.3)',
              textAlign: 'center',
            }}
          >
            Start Your Free Trial.
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
