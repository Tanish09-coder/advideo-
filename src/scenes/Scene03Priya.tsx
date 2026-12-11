import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BedroomDresserInteractiveBg, SurePlusGradientBg} from '../assets/backgrounds/MovieBackgrounds';
import {DigitalPrescriptionScreen} from '../components/MedicalScreens';
import {MovieCharacter} from '../components/MovieCharacter';
import {Smartphone} from '../components/Smartphone';
import {COLORS} from '../constants/theme';

interface Scene03Props {
  solutionStartFrame: number;
  priyaTalking: boolean;
}

export const Scene03Priya: React.FC<Scene03Props> = ({solutionStartFrame, priyaTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isSolution = frame >= solutionStartFrame;
  const solLocal = Math.max(0, frame - solutionStartFrame);

  // Priya pulls open dresser drawer and digs into open handbag
  const drawerOpen = interpolate(frame, [4, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bagShake = !isSolution ? Math.sin(frame * 0.55) * 6 : 0;

  // When solution starts: Priya reaches for phone on dresser (0..22), then zooms into Digital Rx
  const reachProg = interpolate(solLocal, [0, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoomInUI = solLocal >= 22;
  const uiFade = spring({
    frame: Math.max(0, solLocal - 22),
    fps,
    config: {damping: 14, stiffness: 130},
  });

  const paperFloat = Math.sin(frame * 0.3) * 14;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {!zoomInUI && (
        <AbsoluteFill>
          <BedroomDresserInteractiveBg drawerOpen={drawerOpen} bagShake={bagShake} />

          {/* Flying paper scraps when searching */}
          {!isSolution && frame > 18 && (
            <svg width="180" height="120" viewBox="0 0 180 120" style={{position: 'absolute', bottom: 920 + paperFloat, left: 530}}>
              <rect x="20" y="30" width="46" height="36" rx="4" transform="rotate(-22 20 30)" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="2.8" />
              <rect x="95" y="15" width="42" height="34" rx="4" transform="rotate(18 95 15)" fill="#FEF3C7" stroke={COLORS.ink} strokeWidth="2.8" />
            </svg>
          )}

          {/* Priya facing right toward dresser, digging into open handbag / reaching phone */}
          <div style={{position: 'absolute', bottom: 345, left: 325}}>
            <MovieCharacter
              characterId="priya"
              action={isSolution ? 'reachPhone' : 'digBag'}
              expression={isSolution ? 'relieved' : 'worried'}
              facing="right"
              reachProgress={reachProg}
              isTalking={priyaTalking}
              scale={1.58}
            />
          </div>
        </AbsoluteFill>
      )}

      {zoomInUI && (
        <AbsoluteFill style={{opacity: uiFade}}>
          <SurePlusGradientBg />

          <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: COLORS.brandGreen, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 34px', fontFamily: 'Poppins, sans-serif', fontSize: 29, fontWeight: 800, boxShadow: '0 10px 24px rgba(58, 181, 74, 0.24)'}}>
              Digital Prescription on Phone
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 72}}>
            <Smartphone
              width={455}
              height={815}
              entranceDelay={solutionStartFrame + 22}
              tiltDeg={-1.5}
              glowColor={COLORS.brandGreen}
            >
              <DigitalPrescriptionScreen delayFrames={solutionStartFrame + 30} />
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <MovieCharacter
              characterId="priya"
              action="holdPhone"
              expression="happy"
              facing="right"
              scale={1.48}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
