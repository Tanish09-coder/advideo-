import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BedroomDresserBg, SurePlusGradientBg} from '../assets/backgrounds/CartoonBackgrounds';
import {Character} from '../components/Character';
import {DigitalPrescriptionScreen} from '../components/MedicalScreens';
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
  const solTransition = spring({
    frame: solLocal,
    fps,
    config: {damping: 14, stiffness: 120},
  });

  // Animated searching bag & flying papers
  const bagShake = Math.sin(frame * 0.55) * 8;
  const paperFloat = Math.sin(frame * 0.25) * 14;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* PROBLEM PHASE: Searching handbag, drawer, table */}
      {!isSolution && (
        <AbsoluteFill>
          <BedroomDresserBg />

          {/* Top Problem Label */}
          <div
            style={{
              position: 'absolute',
              top: 115,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: '#FEF3C7',
                border: `4px solid ${COLORS.ink}`,
                borderRadius: 24,
                padding: '12px 30px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 32,
                fontWeight: 800,
                color: '#92400E',
              }}
            >
              Where is the Paper Prescription?
            </div>
          </div>

          {/* Handbag being rummaged through on left */}
          <svg
            width="230"
            height="210"
            viewBox="0 0 230 210"
            style={{
              position: 'absolute',
              bottom: 530,
              left: 70,
              transform: `rotate(${bagShake}deg)`,
            }}
          >
            <path d="M72 68 C72 22, 158 22, 158 68" stroke={COLORS.ink} strokeWidth="9" fill="none" />
            <rect x="30" y="66" width="170" height="120" rx="26" fill="#C2410C" stroke={COLORS.ink} strokeWidth="4.5" />
            <path d="M30 96 L200 96" stroke={COLORS.ink} strokeWidth="4" />
            <rect x="98" y="88" width="34" height="22" rx="6" fill="#FBBF24" stroke={COLORS.ink} strokeWidth="3" />
          </svg>

          {/* Question Marks & Scattered Paper Scraps */}
          <div
            style={{
              position: 'absolute',
              top: 460 + paperFloat,
              left: 160,
              fontFamily: 'Poppins, sans-serif',
              fontSize: 64,
              fontWeight: 900,
              color: '#DC2626',
            }}
          >
            ?
          </div>
          <div
            style={{
              position: 'absolute',
              top: 520 - paperFloat,
              right: 170,
              fontFamily: 'Poppins, sans-serif',
              fontSize: 54,
              fontWeight: 900,
              color: '#D97706',
            }}
          >
            ?
          </div>

          {/* Priya Searching */}
          <div
            style={{
              position: 'absolute',
              bottom: 335,
              left: '50%',
              transform: 'translateX(-55%)',
            }}
          >
            <Character
              characterId="priya"
              expression="worried"
              pose="searching"
              prop="paper"
              isTalking={priyaTalking}
              lookDir={Math.sin(frame * 0.14) > 0 ? 1 : -1}
              scale={1.82}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* SOLUTION PHASE: Digital Prescription on Smartphone */}
      {isSolution && (
        <AbsoluteFill
          style={{
            opacity: solTransition,
            transform: `translateY(${interpolate(solTransition, [0, 1], [60, 0])}px)`,
          }}
        >
          <SurePlusGradientBg />

          <div
            style={{
              position: 'absolute',
              top: 100,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: COLORS.brandGreen,
                color: '#FFFFFF',
                border: `4px solid ${COLORS.ink}`,
                borderRadius: 999,
                padding: '12px 34px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 30,
                fontWeight: 800,
                boxShadow: '0 10px 24px rgba(58, 181, 74, 0.24)',
              }}
            >
              Digital Prescription on Phone
            </div>
          </div>

          {/* Smartphone Mockup */}
          <div style={{position: 'absolute', top: 225, right: 78}}>
            <Smartphone
              width={450}
              height={810}
              entranceDelay={solutionStartFrame + 4}
              tiltDeg={-1.5}
              glowColor={COLORS.brandGreen}
            >
              <DigitalPrescriptionScreen delayFrames={solutionStartFrame + 14} />
            </Smartphone>
          </div>

          {/* Relieved Priya */}
          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <Character
              characterId="priya"
              expression="happy"
              pose="holdingPhone"
              prop="phone"
              lookDir={1}
              scale={1.55}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
