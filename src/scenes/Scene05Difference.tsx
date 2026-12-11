import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicReceptionLobbyBg, DoctorConsultationCabinBg} from '../assets/backgrounds/ClinicStoryBackgrounds';
import {ClinicCharacter} from '../components/ClinicCharacter';
import {COLORS} from '../constants/theme';

interface Scene05Props {
  doctorTalking: boolean;
}

export const Scene05Difference: React.FC<Scene05Props> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Beat 1 (0..62): Patient arrives cheerfully at reception; Receptionist welcomes & checks schedule
  // Beat 2 (62..142): Doctor welcomes patient into consultation room (chair occupied! organized!)
  const inCabin = frame >= 62;
  const doorOpen = interpolate(frame, [0, 18, 50, 62], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const riyaX = interpolate(frame, [4, 48], [60, 480], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const cabinFade = spring({frame: Math.max(0, frame - 62), fps, config: {damping: 14, stiffness: 130}});

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* BEAT 1: Patient arrives at Reception */}
      {!inCabin && (
        <AbsoluteFill>
          <ClinicReceptionLobbyBg doorOpen={doorOpen} />

          <div style={{position: 'absolute', bottom: 455, left: 750}}>
            <ClinicCharacter
              characterId="receptionist"
              action="welcome"
              expression="happy"
              facing="left"
              scale={0.96}
            />
          </div>

          <div style={{position: 'absolute', bottom: 345, left: riyaX}}>
            <ClinicCharacter
              characterId="riya"
              action={frame < 48 ? 'walk' : 'stand'}
              expression="happy"
              facing="right"
              scale={1.32}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 2: Consultation Starts On Time — Chair Occupied, Doctor Organised */}
      {inCabin && (
        <AbsoluteFill style={{opacity: cabinFade}}>
          <DoctorConsultationCabinBg
            clockHourDeg={330}
            clockMinDeg={0}
            chairOccupied
            monitorMode="sureplus"
          />

          {/* Green "On-Time Consultation ✓" badge */}
          <div style={{position: 'absolute', top: 105, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: COLORS.brandGreen, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 32px', fontFamily: 'Poppins, sans-serif', fontSize: 30, fontWeight: 800, boxShadow: '0 10px 24px rgba(58, 181, 74, 0.24)'}}>
              ✓ 11:00 AM Consultation On Time
            </div>
          </div>

          {/* Doctor welcoming patient */}
          <div style={{position: 'absolute', bottom: 345, left: 85}}>
            <ClinicCharacter
              characterId="doctor"
              action="welcome"
              expression="happy"
              facing="right"
              isTalking={doctorTalking}
              scale={1.45}
            />
          </div>

          {/* Riya seated comfortably on the consultation chair! */}
          <div style={{position: 'absolute', bottom: 455, left: 525}}>
            <ClinicCharacter
              characterId="riya"
              action="sit"
              expression="happy"
              facing="left"
              scale={1.32}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
