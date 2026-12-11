import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicStreetBg} from '../assets/backgrounds/MovieBackgrounds';
import {MovieCharacter} from '../components/MovieCharacter';
import {COLORS} from '../constants/theme';

interface Scene01Props {
  durationInFrames: number;
}

export const Scene01Opening: React.FC<Scene01Props> = ({durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Smooth camera pan across clinic street
  const panX = interpolate(frame, [0, durationInFrames], [0, -70], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });

  // Sliding glass doors open as patients exit
  const doorOpen = interpolate(frame, [4, 24, 70, 95], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Riya walks out of clinic doors toward left-foreground, then checks watch looking rushed
  const riyaExitProgress = interpolate(frame, [6, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const riyaX = interpolate(riyaExitProgress, [0, 1], [360, 125]);
  const riyaY = interpolate(riyaExitProgress, [0, 1], [540, 410]);
  const riyaScale = interpolate(riyaExitProgress, [0, 1], [0.85, 1.24]);
  const riyaArrived = frame >= 72;

  // Arjun walks out slightly after Riya toward right-foreground
  const arjunExitProgress = interpolate(frame, [14, 86], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const arjunX = interpolate(arjunExitProgress, [0, 1], [415, 650]);
  const arjunY = interpolate(arjunExitProgress, [0, 1], [540, 415]);
  const arjunScale = interpolate(arjunExitProgress, [0, 1], [0.85, 1.24]);
  const arjunArrived = frame >= 86;

  // Hook question pops cleanly in final third
  const hookStart = Math.max(45, durationInFrames - 56);
  const hookPop = spring({
    frame: Math.max(0, frame - hookStart),
    fps,
    config: {damping: 12, stiffness: 150},
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#DBEAFE', overflow: 'hidden'}}>
      <ClinicStreetBg panX={panX} doorOpen={doorOpen} />

      {/* Riya walking out of clinic */}
      <div style={{position: 'absolute', bottom: riyaY, left: riyaX}}>
        <MovieCharacter
          characterId="riya"
          action={riyaArrived ? 'checkWatch' : 'walk'}
          expression={riyaArrived ? 'worried' : 'neutral'}
          facing={riyaArrived ? 'front' : 'left'}
          scale={riyaScale}
          phaseOffset={0}
        />
      </div>

      {/* Arjun walking out of clinic */}
      <div style={{position: 'absolute', bottom: arjunY, left: arjunX}}>
        <MovieCharacter
          characterId="bill"
          action={arjunArrived ? 'flipWallet' : 'walk'}
          expression={arjunArrived ? 'thinking' : 'neutral'}
          facing={arjunArrived ? 'front' : 'right'}
          scale={arjunScale}
          phaseOffset={14}
        />
      </div>

      {/* Hinglish Hook Question Banner */}
      {frame >= hookStart && (
        <div
          style={{
            position: 'absolute',
            top: 125,
            left: 56,
            right: 56,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${hookPop})`,
          }}
        >
          <div
            style={{
              background: COLORS.brandNavy,
              color: '#FFFFFF',
              border: `4px solid ${COLORS.ink}`,
              borderRadius: 28,
              padding: '20px 34px',
              textAlign: 'center',
              boxShadow: '0 14px 32px rgba(15, 23, 42, 0.24)',
            }}
          >
            <div
              style={{
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 38,
                fontWeight: 800,
                lineHeight: 1.25,
              }}
            >
              Kya aapke clinic mein bhi aisa hota hai?
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
