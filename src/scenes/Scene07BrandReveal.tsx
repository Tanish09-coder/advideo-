import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SurePlusGradientBg} from '../assets/backgrounds/MovieBackgrounds';
import {COLORS} from '../constants/theme';

export const Scene07BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardPop = spring({frame: Math.max(0, frame - 4), fps, config: {damping: 13, stiffness: 125}});
  const logoPop = spring({frame: Math.max(0, frame - 8), fps, config: {damping: 12, stiffness: 140}});
  const sloganPop = spring({frame: Math.max(0, frame - 18), fps, config: {damping: 14, stiffness: 130}});
  const ctaPop = spring({frame: Math.max(0, frame - 34), fps, config: {damping: 10, stiffness: 150}});
  const pulse = 1 + Math.sin(frame * 0.2) * 0.035;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <SurePlusGradientBg soft />

      <svg width="1080" height="400" viewBox="0 0 1080 400" style={{position: 'absolute', top: 0, left: 0}}>
        <path d="M0 0 H1080 V170 Q540 295 0 170 Z" fill={COLORS.brandBlue} opacity="0.1" />
      </svg>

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
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 42,
            border: `4px solid ${COLORS.brandCyan}44`,
            padding: '44px 46px 52px',
            boxShadow: '0 24px 60px rgba(0, 114, 188, 0.16)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `scale(${cardPop})`,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* Official Uploaded Sure+ Logo cropped cleanly around the mark */}
          <div
            style={{
              width: 680,
              height: 230,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${logoPop})`,
            }}
          >
            <Img
              src={staticFile('logo/sureplus-logo.jpg')}
              style={{width: 680, height: 680, objectFit: 'cover'}}
            />
          </div>

          <div
            style={{
              marginTop: 10,
              fontSize: 40,
              fontWeight: 900,
              color: COLORS.brandBlue,
              textAlign: 'center',
              lineHeight: 1.22,
              opacity: sloganPop,
              transform: `translateY(${interpolate(sloganPop, [0, 1], [20, 0])}px)`,
            }}
          >
            NEVER LOSE TOUCH WITH YOUR PATIENTS.
          </div>

          <div
            style={{
              marginTop: 22,
              height: 4,
              width: 180,
              borderRadius: 4,
              background: `linear-gradient(90deg, ${COLORS.brandCyan}, ${COLORS.brandGreen})`,
              opacity: sloganPop,
            }}
          />

          <div
            style={{
              marginTop: 22,
              fontSize: 30,
              fontWeight: 700,
              color: COLORS.inkSoft,
              textAlign: 'center',
              lineHeight: 1.4,
              opacity: sloganPop,
            }}
          >
            Smarter Clinic Management.
            <br />
            Better Patient Experience.
          </div>

          <div
            style={{
              marginTop: 40,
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
