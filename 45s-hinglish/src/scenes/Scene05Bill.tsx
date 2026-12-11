import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {StudyDeskInteractiveBg, SurePlusGradientBg} from '../assets/backgrounds/MovieBackgrounds';
import {MovieCharacter} from '../components/MovieCharacter';
import {Smartphone} from '../components/Smartphone';
import {WhatsAppMessage} from '../components/WhatsAppMessage';
import {COLORS} from '../constants/theme';

interface Scene05Props {
  solutionStartFrame: number;
  billTalking: boolean;
}

export const Scene05Bill: React.FC<Scene05Props> = ({solutionStartFrame, billTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isSolution = frame >= solutionStartFrame;
  const solLocal = Math.max(0, frame - solutionStartFrame);

  // Arjun paces slightly while flipping wallet, then reaches for lit phone on desk
  const paceX = !isSolution ? 310 + Math.sin(frame * 0.14) * 35 : 390;
  const reachProg = interpolate(solLocal, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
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
          <StudyDeskInteractiveBg phoneLit={isSolution} />

          <div style={{position: 'absolute', bottom: 345, left: paceX}}>
            <MovieCharacter
              characterId="bill"
              action={isSolution ? 'reachPhone' : 'flipWallet'}
              expression={isSolution ? 'happy' : 'worried'}
              facing="right"
              reachProgress={reachProg}
              isTalking={billTalking}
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
              Consultation Bills on WhatsApp
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 72}}>
            <Smartphone
              width={455}
              height={815}
              entranceDelay={solutionStartFrame + 20}
              tiltDeg={-1.5}
              glowColor={COLORS.brandGreen}
            >
              <WhatsAppMessage
                badgeText="Consultation Bill"
                title="Receipt from Dr. Sharma's Clinic"
                lines={[
                  'Aapke visit ke liye dhanyavaad!',
                  'Aapka consultation bill neeche attached hai.',
                ]}
                attachmentTitle="Consultation Bill • ₹500"
                attachmentMeta="Paid • Sure+ Digital Receipt"
                attachmentType="bill"
                delayFrames={solutionStartFrame + 28}
              />
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <MovieCharacter
              characterId="bill"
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
