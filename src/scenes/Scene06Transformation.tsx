import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SurePlusGradientBg} from '../assets/backgrounds/CartoonBackgrounds';
import {Character} from '../components/Character';
import {SurePlusLogo} from '../components/SurePlusLogo';
import {COLORS} from '../constants/theme';

export const Scene06Transformation: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const headerPop = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: {damping: 12, stiffness: 140},
  });

  const cards = [
    {
      char: 'riya' as const,
      name: 'Riya',
      feature: 'Calls & WhatsApp Reminders',
      icon: '🔔',
      color: COLORS.brandCyan,
      pose: 'holdingPhone' as const,
      delay: 8,
    },
    {
      char: 'priya' as const,
      name: 'Priya',
      feature: 'Digital Prescription',
      icon: '📋',
      color: COLORS.brandGreen,
      pose: 'holdingPhone' as const,
      delay: 16,
    },
    {
      char: 'jiya' as const,
      name: 'Jiya',
      feature: 'Previous Reports',
      icon: '📄',
      color: COLORS.brandBlue,
      pose: 'holdingPhone' as const,
      delay: 24,
    },
    {
      char: 'bill' as const,
      name: 'Patient',
      feature: 'Bills on WhatsApp',
      icon: '💬',
      color: '#16A34A',
      pose: 'thumbsUp' as const,
      delay: 32,
    },
  ];

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <SurePlusGradientBg />

      {/* Top Headline & Mini Logo */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${headerPop})`,
        }}
      >
        <SurePlusLogo scale={0.56} />
        <div
          style={{
            marginTop: 12,
            background: COLORS.brandNavy,
            color: '#FFFFFF',
            border: `4px solid ${COLORS.ink}`,
            borderRadius: 24,
            padding: '14px 30px',
            fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
            fontSize: 34,
            fontWeight: 800,
            textAlign: 'center',
            boxShadow: '0 10px 24px rgba(15, 23, 42, 0.16)',
          }}
        >
          One Smarter Way to Stay Connected
        </div>
      </div>

      {/* All 4 Characters Together with Their Sure+ Solutions */}
      <div
        style={{
          position: 'absolute',
          top: 375,
          left: 48,
          right: 48,
          bottom: 300,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 26,
        }}
      >
        {cards.map((c, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - c.delay),
            fps,
            config: {damping: 12, stiffness: 140},
          });
          return (
            <div
              key={idx}
              style={{
                background: idx % 2 === 0 ? '#F4FAFE' : '#F2FBF4',
                borderRadius: 32,
                border: `4px solid ${COLORS.ink}`,
                padding: '20px 16px 0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                overflow: 'hidden',
                transform: `scale(${pop})`,
                boxShadow: '0 14px 28px rgba(0, 114, 188, 0.12)',
              }}
            >
              {/* Feature Badge */}
              <div
                style={{
                  background: c.color,
                  color: '#FFFFFF',
                  borderRadius: 16,
                  padding: '11px 14px',
                  width: '100%',
                  textAlign: 'center',
                  fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                  fontWeight: 800,
                  fontSize: 23,
                  border: `3px solid ${COLORS.ink}`,
                  boxSizing: 'border-box',
                }}
              >
                {c.icon} {c.feature}
              </div>

              {/* Happy Character */}
              <div style={{marginTop: 6, marginBottom: -30}}>
                <Character
                  characterId={c.char}
                  expression="happy"
                  pose={c.pose}
                  prop={c.pose === 'holdingPhone' ? 'phone' : 'none'}
                  upperBodyOnly
                  scale={1.55}
                  phaseOffset={idx * 19}
                />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
