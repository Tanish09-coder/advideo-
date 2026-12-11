import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DoctorRoomBg, SurePlusGradientBg} from '../assets/backgrounds/CartoonBackgrounds';
import {Character} from '../components/Character';
import {MedicalReportScreen} from '../components/MedicalScreens';
import {Smartphone} from '../components/Smartphone';
import {COLORS} from '../constants/theme';

interface Scene04Props {
  solutionStartFrame: number;
  doctorTalking: boolean;
  jiyaTalking: boolean;
}

export const Scene04Jiya: React.FC<Scene04Props> = ({
  solutionStartFrame,
  doctorTalking,
  jiyaTalking,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isSolution = frame >= solutionStartFrame;
  const solLocal = Math.max(0, frame - solutionStartFrame);
  const solTransition = spring({
    frame: solLocal,
    fps,
    config: {damping: 14, stiffness: 120},
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* PROBLEM PHASE: Jiya visiting Doctor, cannot find previous report */}
      {!isSolution && (
        <AbsoluteFill>
          <DoctorRoomBg />

          {/* Header Pill */}
          <div
            style={{
              position: 'absolute',
              top: 110,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: '#EDE9FE',
                border: `4px solid ${COLORS.ink}`,
                borderRadius: 24,
                padding: '12px 30px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 31,
                fontWeight: 800,
                color: '#5B21B6',
              }}
            >
              Lost Among All Her Documents...
            </div>
          </div>

          {/* Messy stack of loose paper folders centered on desk */}
          <svg width="260" height="170" viewBox="0 0 260 170" style={{position: 'absolute', bottom: 825, left: 410}}>
            <rect x="20" y="95" width="160" height="24" rx="4" transform="rotate(-6 20 95)" fill="#FEF3C7" stroke={COLORS.ink} strokeWidth="3" />
            <rect x="35" y="75" width="160" height="24" rx="4" transform="rotate(4 35 75)" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="3" />
            <rect x="26" y="55" width="160" height="24" rx="4" transform="rotate(-3 26 55)" fill="#DBEAFE" stroke={COLORS.ink} strokeWidth="3" />
            <text x="195" y="70" fill="#DC2626" fontFamily="Poppins, sans-serif" fontWeight="900" fontSize="48">?</text>
          </svg>

          {/* Doctor on Left */}
          <div style={{position: 'absolute', bottom: 350, left: 45}}>
            <Character
              characterId="doctor"
              expression={doctorTalking ? 'thinking' : 'neutral'}
              pose={doctorTalking ? 'pointing' : 'idle'}
              prop="clipboard"
              isTalking={doctorTalking}
              lookDir={1}
              scale={1.58}
            />
          </div>

          {/* Jiya on Right */}
          <div style={{position: 'absolute', bottom: 345, right: 45}}>
            <Character
              characterId="jiya"
              expression="worried"
              pose={jiyaTalking ? 'palmsUp' : 'searching'}
              isTalking={jiyaTalking}
              lookDir={-1}
              scale={1.58}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* SOLUTION PHASE: Jiya accessing Previous Report on her phone */}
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
                background: COLORS.brandBlue,
                color: '#FFFFFF',
                border: `4px solid ${COLORS.ink}`,
                borderRadius: 999,
                padding: '12px 34px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 30,
                fontWeight: 800,
                boxShadow: '0 10px 24px rgba(0, 114, 188, 0.24)',
              }}
            >
              Previous Report Ready on Phone
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 78}}>
            <Smartphone
              width={450}
              height={810}
              entranceDelay={solutionStartFrame + 4}
              tiltDeg={1.5}
              glowColor={COLORS.brandCyan}
            >
              <MedicalReportScreen delayFrames={solutionStartFrame + 14} />
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <Character
              characterId="jiya"
              expression="relieved"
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
