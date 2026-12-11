import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DoctorConsultationCabinBg} from '../assets/backgrounds/ClinicStoryBackgrounds';
import {ClinicCharacter} from '../components/ClinicCharacter';
import {COLORS} from '../constants/theme';

interface Scene03Props {
  doctorTalking: boolean;
}

export const Scene03Realisation: React.FC<Scene03Props> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardPop = spring({frame: Math.max(0, frame - 6), fps, config: {damping: 14, stiffness: 130}});
  const waitPop = spring({frame: Math.max(0, frame - 65), fps, config: {damping: 14, stiffness: 130}});
  const gapPulse = 0.85 + Math.sin(frame * 0.25) * 0.15;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <DoctorConsultationCabinBg
        clockHourDeg={340}
        clockMinDeg={90}
        chairOccupied={false}
        monitorMode="missed"
      />

      {/* Top Schedule Gap Visualization */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 58,
          right: 58,
          transform: `scale(${cardPop})`,
          background: '#FFFFFF',
          borderRadius: 26,
          border: `4px solid ${COLORS.ink}`,
          padding: '16px 24px',
          boxShadow: '0 16px 36px rgba(15, 23, 42, 0.16)',
          fontFamily: 'Poppins, sans-serif',
        }}
      >
        <div style={{fontSize: 23, fontWeight: 800, color: COLORS.brandNavy, marginBottom: 14}}>
          Today's Clinic Schedule
        </div>
        {[
          {time: '10:30 AM', label: 'Consultation Done', bg: '#ECFDF5', border: '#10B981', text: '#047857'},
          {time: '11:00 AM', label: 'MISSED — Empty Gap (30 mins lost)', bg: '#FEF2F2', border: COLORS.alertRed, text: '#B91C1C', isGap: true},
          {time: '11:30 AM', label: 'Next Scheduled Patient', bg: '#F8FAFC', border: '#CBD5E1', text: '#475569'},
        ].map((slot, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: slot.bg,
              border: `3px solid ${slot.border}`,
              borderRadius: 14,
              padding: '11px 16px',
              marginBottom: idx < 2 ? 10 : 0,
              opacity: slot.isGap ? gapPulse : 1,
            }}
          >
            <span style={{fontWeight: 800, fontSize: 19, color: COLORS.ink}}>{slot.time}</span>
            <span style={{fontWeight: 800, fontSize: 18, color: slot.text}}>{slot.label}</span>
          </div>
        ))}
      </div>

      {/* Waiting Area Thought Peek on Right: Waiting patient who could have been scheduled */}
      {frame >= 65 && (
        <div
          style={{
            position: 'absolute',
            top: 470,
            right: 54,
            width: 390,
            background: '#FFFFFF',
            border: `4px solid ${COLORS.ink}`,
            borderRadius: 26,
            padding: '14px 18px 0',
            transform: `scale(${waitPop})`,
            boxShadow: '0 14px 28px rgba(15, 23, 42, 0.16)',
            overflow: 'hidden',
          }}
        >
          <div style={{fontFamily: 'Poppins, sans-serif', fontSize: 19, fontWeight: 800, color: COLORS.brandBlue, textAlign: 'center'}}>
            Waiting Area — Patient Could Have Been Scheduled
          </div>
          <div style={{display: 'flex', justifyContent: 'center', marginTop: -68, marginBottom: -16}}>
            <ClinicCharacter
              characterId="waiting_elder"
              action="sit"
              expression="thinking"
              facing="left"
              scale={0.95}
            />
          </div>
        </div>
      )}

      {/* Disappointed Doctor glancing at empty chair / waiting room */}
      <div style={{position: 'absolute', bottom: 345, left: 65}}>
        <ClinicCharacter
          characterId="doctor"
          action="handOnForehead"
          expression="disappointed"
          facing="right"
          isTalking={doctorTalking}
          scale={1.45}
        />
      </div>
    </AbsoluteFill>
  );
};
