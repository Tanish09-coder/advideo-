import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicExteriorBg} from '../assets/backgrounds/CartoonBackgrounds';
import {Character} from '../components/Character';
import {COLORS} from '../constants/theme';

interface Scene01Props {
  durationInFrames: number;
}

export const Scene01Opening: React.FC<Scene01Props> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Phase 1 (0 -> 45%): Clinic exterior establishing shot + gentle push in
  // Phase 2 (45% -> 100%): Quick montage cards of 4 patient frustrations + "Does this happen at your clinic?"
  const splitFrame = Math.floor(durationInFrames * 0.42);
  const inMontage = frame >= splitFrame;

  const clinicScale = interpolate(frame, [0, splitFrame], [1.0, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  const bannerPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: {damping: 13, stiffness: 130},
  });

  const montageSlide = spring({
    frame: Math.max(0, frame - splitFrame),
    fps,
    config: {damping: 14, stiffness: 120},
  });

  const hookPop = spring({
    frame: Math.max(0, frame - (splitFrame + 12)),
    fps,
    config: {damping: 12, stiffness: 140},
  });

  const problemCards = [
    {
      char: 'riya' as const,
      expr: 'shocked' as const,
      pose: 'handOnHead' as const,
      badge: 'Missed Visit!',
      icon: '📅',
      bgTint: '#FFF5F5',
      color: '#F1685A',
      delay: 4,
    },
    {
      char: 'priya' as const,
      expr: 'worried' as const,
      pose: 'searching' as const,
      badge: 'Lost Rx Paper!',
      icon: '📋',
      bgTint: '#FFFBEB',
      color: '#E5A335',
      delay: 12,
    },
    {
      char: 'jiya' as const,
      expr: 'worried' as const,
      pose: 'palmsUp' as const,
      badge: 'Missing Report!',
      icon: '📄',
      bgTint: '#F5F3FF',
      color: '#7C5CBA',
      delay: 20,
    },
    {
      char: 'bill' as const,
      expr: 'thinking' as const,
      pose: 'searching' as const,
      badge: 'Where is Bill?',
      icon: '🧾',
      bgTint: '#F0F9FF',
      color: '#268CAE',
      delay: 28,
    },
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#E0F2FE', overflow: 'hidden'}}>
      {/* Part 1: Clinic Exterior */}
      <AbsoluteFill
        style={{
          transform: `scale(${clinicScale})`,
          opacity: inMontage ? interpolate(frame, [splitFrame, splitFrame + 10], [1, 0], {extrapolateRight: 'clamp'}) : 1,
        }}
      >
        <ClinicExteriorBg />

        {/* Friendly patients outside clinic */}
        <div style={{position: 'absolute', bottom: 420, left: 235}}>
          <Character characterId="riya" expression="happy" pose="idle" scale={0.86} phaseOffset={0} />
        </div>
        <div style={{position: 'absolute', bottom: 420, right: 235}}>
          <Character characterId="bill" expression="neutral" pose="idle" scale={0.86} flipX phaseOffset={20} />
        </div>

        {/* Top Opening Hook Card */}
        <div
          style={{
            position: 'absolute',
            top: 125,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${bannerPop})`,
          }}
        >
          <div
            style={{
              background: 'rgba(255,255,255,0.95)',
              border: `4px solid ${COLORS.ink}`,
              borderRadius: 28,
              padding: '22px 34px',
              textAlign: 'center',
              boxShadow: '0 14px 32px rgba(15, 23, 42, 0.16)',
            }}
          >
            <div
              style={{
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 38,
                fontWeight: 800,
                color: COLORS.brandNavy,
              }}
            >
              After the Clinic Visit...
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Part 2: Quick Sequence of Everyday Patient Frustrations */}
      {inMontage && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, #FFF7ED 0%, #FEF2F2 100%)',
            transform: `translateY(${interpolate(montageSlide, [0, 1], [120, 0])}px)`,
            opacity: montageSlide,
            padding: '100px 54px 310px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Question Hook Headline */}
          <div
            style={{
              transform: `scale(${hookPop})`,
              background: COLORS.brandNavy,
              color: '#FFFFFF',
              borderRadius: 28,
              border: `4px solid ${COLORS.ink}`,
              padding: '22px 38px',
              textAlign: 'center',
              marginBottom: 44,
              boxShadow: '0 12px 28px rgba(15, 23, 42, 0.22)',
            }}
          >
            <div
              style={{
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.2,
              }}
            >
              Does this happen at your clinic?
            </div>
          </div>

          {/* 2x2 Frustration Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 28,
              width: '100%',
              flex: 1,
            }}
          >
            {problemCards.map((card, i) => {
              const cPop = spring({
                frame: Math.max(0, frame - (splitFrame + card.delay)),
                fps,
                config: {damping: 12, stiffness: 150},
              });
              return (
                <div
                  key={i}
                  style={{
                    background: card.bgTint,
                    borderRadius: 30,
                    border: `4px solid ${COLORS.ink}`,
                    padding: '22px 16px 0',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    overflow: 'hidden',
                    transform: `scale(${cPop})`,
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.1)',
                  }}
                >
                  <div
                    style={{
                      background: card.color,
                      color: '#FFFFFF',
                      fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                      fontWeight: 800,
                      fontSize: 25,
                      padding: '9px 20px',
                      borderRadius: 999,
                      border: `3px solid ${COLORS.ink}`,
                    }}
                  >
                    {card.icon} {card.badge}
                  </div>
                  <div style={{marginTop: 8, marginBottom: -30}}>
                    <Character
                      characterId={card.char}
                      expression={card.expr}
                      pose={card.pose}
                      upperBodyOnly
                      scale={1.52}
                      phaseOffset={i * 17}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
