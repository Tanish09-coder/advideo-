import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicStreetBg} from '../assets/backgrounds/MovieBackgrounds';
import {MovieCharacter} from '../components/MovieCharacter';
import {COLORS} from '../constants/theme';

interface Scene06Props {
  durationInFrames: number;
}

export const Scene06Transformation: React.FC<Scene06Props> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Continuous cinematic street tracking pan as all 4 patients walk together past clinic!
  const panX = interpolate(frame, [0, durationInFrames], [0, -140], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  // Patients walk steadily right-to-left or left-to-right across sunny sidewalk
  const walkProg = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bannerPop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: {damping: 13, stiffness: 130},
  });

  const walkers = [
    {id: 'riya' as const, startX: 40, endX: 250, bottom: 280, phase: 0, pill: '🔔 Call & WhatsApp', color: COLORS.brandCyan},
    {id: 'priya' as const, startX: 230, endX: 430, bottom: 305, phase: 11, pill: '📋 Digital Rx', color: COLORS.brandGreen},
    {id: 'jiya' as const, startX: 410, endX: 605, bottom: 275, phase: 22, pill: '📄 Old Reports', color: COLORS.brandBlue},
    {id: 'bill' as const, startX: 590, endX: 775, bottom: 300, phase: 33, pill: '💬 WhatsApp Bill', color: '#16A34A'},
  ];

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicStreetBg panX={panX} doorOpen={0.9} />

      {/* Doctor smiling and waving from the clinic doorway */}
      <div style={{position: 'absolute', bottom: 565, left: 375 + panX}}>
        <MovieCharacter
          characterId="doctor"
          action="wave"
          expression="happy"
          facing="front"
          scale={0.95}
        />
      </div>

      {/* Top Banner */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${bannerPop})`,
        }}
      >
        <div
          style={{
            background: COLORS.brandNavy,
            color: '#FFFFFF',
            border: `4px solid ${COLORS.ink}`,
            borderRadius: 24,
            padding: '14px 32px',
            fontFamily: 'Poppins, sans-serif',
            fontSize: 34,
            fontWeight: 800,
            textAlign: 'center',
            boxShadow: '0 12px 26px rgba(15, 23, 42, 0.22)',
          }}
        >
          Sabka Smart Solution — Sure+
        </div>
      </div>

      {/* All 4 Happy Patients Walking Together Across the Clinic Street */}
      {walkers.map((w, idx) => {
        const x = interpolate(walkProg, [0, 1], [w.startX, w.endX]);
        return (
          <div key={idx} style={{position: 'absolute', bottom: w.bottom, left: x}}>
            {/* Small floating Sure+ badge moving smoothly above each walking character */}
            <div
              style={{
                position: 'absolute',
                top: -54,
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                background: w.color,
                color: '#FFFFFF',
                border: `3px solid ${COLORS.ink}`,
                borderRadius: 999,
                padding: '6px 14px',
                fontFamily: 'Poppins, sans-serif',
                fontSize: 19,
                fontWeight: 800,
                boxShadow: '0 6px 14px rgba(0,0,0,0.16)',
              }}
            >
              {w.pill}
            </div>
            <MovieCharacter
              characterId={w.id}
              action="walk"
              expression="happy"
              facing="right"
              scale={1.08}
              walkSpeed={0.32}
              phaseOffset={w.phase}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
