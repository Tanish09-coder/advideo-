import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DoctorConsultationBg, SurePlusGradientBg} from '../assets/backgrounds/MovieBackgrounds';
import {MedicalReportScreen} from '../components/MedicalScreens';
import {MovieCharacter} from '../components/MovieCharacter';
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

  // Jiya walks in from the doorway on the right (0..28) up to the consultation desk!
  const jiyaWalkDone = frame >= 28;
  const jiyaX = interpolate(frame, [0, 28], [860, 620], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // After Doctor asks (frame 55..solutionStart), Jiya digs through desk folder then shrugs
  const jiyaSearching = frame >= 52 && frame < 90;

  // Solution: Jiya pulls out phone & shows Doctor (0..22), then foreground Medical Report view
  const zoomInUI = solLocal >= 20;
  const uiFade = spring({
    frame: Math.max(0, solLocal - 20),
    fps,
    config: {damping: 14, stiffness: 130},
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {!zoomInUI && (
        <AbsoluteFill>
          <DoctorConsultationBg />

          {/* Paper Folder Stack in center of desk */}
          <svg width="240" height="140" viewBox="0 0 240 140" style={{position: 'absolute', bottom: 825, left: 420}}>
            <rect x="20" y="75" width="145" height="22" rx="4" transform={`rotate(${jiyaSearching ? -10 : -4} 20 75)`} fill="#FEF3C7" stroke={COLORS.ink} strokeWidth="3" />
            <rect x="30" y="55" width="145" height="22" rx="4" transform={`rotate(${jiyaSearching ? 9 : 3} 30 55)`} fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="3" />
            {!isSolution && jiyaWalkDone && (
              <text x="180" y="65" fill="#DC2626" fontFamily="Poppins, sans-serif" fontWeight="900" fontSize="44">?</text>
            )}
          </svg>

          {/* Doctor on left facing right toward Jiya */}
          <div style={{position: 'absolute', bottom: 350, left: 45}}>
            <MovieCharacter
              characterId="doctor"
              action={doctorTalking ? 'pointClipboard' : 'stand'}
              expression={isSolution ? 'happy' : 'thinking'}
              facing="right"
              isTalking={doctorTalking}
              scale={1.48}
            />
          </div>

          {/* Jiya walking in from clinic door, searching folder, shrugging, then showing phone */}
          <div style={{position: 'absolute', bottom: 345, left: jiyaX}}>
            <MovieCharacter
              characterId="jiya"
              action={
                !jiyaWalkDone
                  ? 'walk'
                  : isSolution
                    ? 'holdPhone'
                    : jiyaSearching
                      ? 'digBag'
                      : 'shrug'
              }
              expression={isSolution ? 'happy' : 'worried'}
              facing="left"
              isTalking={jiyaTalking}
              scale={1.48}
            />
          </div>
        </AbsoluteFill>
      )}

      {zoomInUI && (
        <AbsoluteFill style={{opacity: uiFade}}>
          <SurePlusGradientBg />

          <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: COLORS.brandBlue, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 34px', fontFamily: 'Poppins, sans-serif', fontSize: 29, fontWeight: 800, boxShadow: '0 10px 24px rgba(0, 114, 188, 0.24)'}}>
              Previous Report Ready on Phone
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 72}}>
            <Smartphone
              width={455}
              height={815}
              entranceDelay={solutionStartFrame + 20}
              tiltDeg={1.5}
              glowColor={COLORS.brandCyan}
            >
              <MedicalReportScreen delayFrames={solutionStartFrame + 28} />
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <MovieCharacter
              characterId="jiya"
              action="holdPhone"
              expression="relieved"
              facing="right"
              scale={1.48}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
