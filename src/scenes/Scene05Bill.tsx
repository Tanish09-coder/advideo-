import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {StudyDeskBg, SurePlusGradientBg} from '../assets/backgrounds/CartoonBackgrounds';
import {Character} from '../components/Character';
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
  const solTransition = spring({
    frame: solLocal,
    fps,
    config: {damping: 14, stiffness: 120},
  });

  const floatQ = Math.sin(frame * 0.22) * 10;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* PROBLEM PHASE: Searching wallet and documents for consultation bill */}
      {!isSolution && (
        <AbsoluteFill>
          <StudyDeskBg />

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
                background: '#E0F2FE',
                border: `4px solid ${COLORS.ink}`,
                borderRadius: 24,
                padding: '12px 30px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 31,
                fontWeight: 800,
                color: '#0369A1',
              }}
            >
              Where Is the Consultation Bill?
            </div>
          </div>

          {/* Scattered receipts/papers on side table */}
          <svg width="240" height="140" viewBox="0 0 240 140" style={{position: 'absolute', bottom: 870, right: 90}}>
            <rect x="20" y="55" width="75" height="60" rx="6" transform="rotate(-14 20 55)" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth="3" />
            <rect x="75" y="45" width="85" height="62" rx="6" transform="rotate(10 75 45)" fill="#FEF3C7" stroke={COLORS.ink} strokeWidth="3" />
            <text x="175" y="65" fill="#DC2626" fontFamily="Poppins, sans-serif" fontWeight="900" fontSize="48">₹?</text>
          </svg>

          <div
            style={{
              position: 'absolute',
              top: 470 + floatQ,
              left: 170,
              fontFamily: 'Poppins, sans-serif',
              fontSize: 56,
              fontWeight: 900,
              color: '#0284C7',
            }}
          >
            ?
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 335,
              left: '50%',
              transform: 'translateX(-55%)',
            }}
          >
            <Character
              characterId="bill"
              expression="worried"
              pose="searching"
              prop="wallet"
              isTalking={billTalking}
              lookDir={Math.sin(frame * 0.16) > 0 ? 1 : -1}
              scale={1.82}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* SOLUTION PHASE: Consultation Bill on WhatsApp */}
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
              Consultation Bills on WhatsApp
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 78}}>
            <Smartphone
              width={450}
              height={810}
              entranceDelay={solutionStartFrame + 4}
              tiltDeg={-1.5}
              glowColor={COLORS.brandGreen}
            >
              <WhatsAppMessage
                badgeText="Consultation Bill"
                title="Receipt from Dr. Sharma's Clinic"
                lines={[
                  'Thank you for visiting today!',
                  'Your consultation bill is attached below for easy access anytime.',
                ]}
                attachmentTitle="Consultation Bill • ₹500"
                attachmentMeta="Paid • Sure+ Digital Receipt"
                attachmentType="bill"
                delayFrames={solutionStartFrame + 14}
              />
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <Character
              characterId="bill"
              expression="happy"
              pose="thumbsUp"
              lookDir={1}
              scale={1.55}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
