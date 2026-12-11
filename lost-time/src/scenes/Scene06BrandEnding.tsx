import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DoctorConsultationCabinBg, SurePlusGradientBg} from '../assets/backgrounds/ClinicStoryBackgrounds';
import {ClinicCharacter} from '../components/ClinicCharacter';
import {COLORS} from '../constants/theme';

interface Scene06Props {
  doctorTalking: boolean;
}

export const Scene06BrandEnding: React.FC<Scene06Props> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // First 48 frames (1.6s): Doctor stands confidently in his clinic
  // Remaining frames (48..end): Clean blue-and-white background with official Sure+ logo & exact CTA text
  const showBrandCard = frame >= 48;
  const brandLocal = Math.max(0, frame - 48);

  const cardPop = spring({frame: brandLocal, fps, config: {damping: 13, stiffness: 125}});
  const logoPop = spring({frame: Math.max(0, brandLocal - 4), fps, config: {damping: 12, stiffness: 140}});
  const textPop = spring({frame: Math.max(0, brandLocal - 14), fps, config: {damping: 14, stiffness: 130}});
  const ctaPop = spring({frame: Math.max(0, brandLocal - 26), fps, config: {damping: 10, stiffness: 150}});
  const pulse = 1 + Math.sin(frame * 0.2) * 0.035;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {!showBrandCard && (
        <AbsoluteFill>
          <DoctorConsultationCabinBg clockHourDeg={330} clockMinDeg={0} chairOccupied={false} monitorMode="sureplus" />
          <div style={{position: 'absolute', bottom: 340, left: '50%', transform: 'translateX(-50%)'}}>
            <ClinicCharacter
              characterId="doctor"
              action="welcome"
              expression="confident"
              facing="front"
              isTalking={doctorTalking}
              scale={1.58}
            />
          </div>
        </AbsoluteFill>
      )}

      {showBrandCard && (
        <AbsoluteFill style={{opacity: cardPop}}>
          <SurePlusGradientBg soft />

          <svg width="1080" height="400" viewBox="0 0 1080 400" style={{position: 'absolute', top: 0, left: 0}}>
            <path d="M0 0 H1080 V170 Q540 295 0 170 Z" fill={COLORS.brandBlue} opacity="0.1" />
          </svg>

          <AbsoluteFill
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '80px 56px 260px',
              fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
            }}
          >
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 42,
                border: `4px solid ${COLORS.brandCyan}44`,
                padding: '44px 46px 52px',
                boxShadow: '0 24px 60px rgba(0, 114, 188, 0.16)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transform: `scale(${cardPop})`,
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              {/* Official Uploaded Sure+ Logo */}
              <div
                style={{
                  width: 680,
                  height: 225,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${logoPop})`,
                }}
              >
                <Img
                  src={staticFile('logo/sureplus-logo.jpg')}
                  style={{width: 680, height: 680, objectFit: 'cover'}}
                />
              </div>

              <div
                style={{
                  marginTop: 10,
                  fontSize: 42,
                  fontWeight: 900,
                  letterSpacing: 3,
                  color: COLORS.brandNavy,
                  opacity: textPop,
                }}
              >
                SURE+
              </div>

              <div
                style={{
                  marginTop: 12,
                  fontSize: 42,
                  fontWeight: 900,
                  color: COLORS.brandBlue,
                  textAlign: 'center',
                  lineHeight: 1.22,
                  opacity: textPop,
                  transform: `translateY(${interpolate(textPop, [0, 1], [18, 0])}px)`,
                }}
              >
                Never Miss a Connection.
              </div>

              <div
                style={{
                  marginTop: 22,
                  height: 4,
                  width: 180,
                  borderRadius: 4,
                  background: `linear-gradient(90deg, ${COLORS.brandCyan}, ${COLORS.brandGreen})`,
                  opacity: textPop,
                }}
              />

              <div
                style={{
                  marginTop: 22,
                  fontSize: 30,
                  fontWeight: 700,
                  color: COLORS.inkSoft,
                  textAlign: 'center',
                  lineHeight: 1.4,
                  opacity: textPop,
                }}
              >
                Smarter Clinic Management.
                <br />
                Better Patient Experience.
              </div>

              <div
                style={{
                  marginTop: 40,
                  transform: `scale(${ctaPop * pulse})`,
                  background: `linear-gradient(135deg, ${COLORS.brandCyan}, ${COLORS.brandBlue})`,
                  color: '#FFFFFF',
                  fontSize: 36,
                  fontWeight: 800,
                  padding: '24px 56px',
                  borderRadius: 999,
                  border: `4px solid ${COLORS.ink}`,
                  boxShadow: '0 14px 30px rgba(0, 114, 188, 0.3)',
                  textAlign: 'center',
                }}
              >
                Start Your Free Trial.
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
