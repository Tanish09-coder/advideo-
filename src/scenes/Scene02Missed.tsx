import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {DoctorConsultationCabinBg} from '../assets/backgrounds/ClinicStoryBackgrounds';
import {ClinicCharacter} from '../components/ClinicCharacter';
import {COLORS} from '../constants/theme';

interface Scene02Props {
  durationInFrames: number;
  doctorTalking: boolean;
}

export const Scene02Missed: React.FC<Scene02Props> = ({durationInFrames, doctorTalking}) => {
  const frame = useCurrentFrame();

  // 0..45: Previous patient exits right; Doctor finishes consultation & checks schedule
  // 45..135: Clock advances 10:30 -> 11:00; Doctor looks toward reception door (empty)
  // 135..246: Clock advances 11:00 -> 11:15; Empty chair + Doctor softly says "Shayad appointment bhool gaya hoga..."
  const patientExiting = frame < 50;
  const exitX = interpolate(frame, [0, 48], [585, 920], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const clockMinDeg = interpolate(frame, [20, 95, 130, 195], [180, 360, 360, 450], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const clockHourDeg = interpolate(frame, [20, 195], [315, 338], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const missedStage = frame >= 145;
  const lookingDoor = frame >= 65 && frame < 145;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <DoctorConsultationCabinBg
        clockHourDeg={clockHourDeg}
        clockMinDeg={clockMinDeg}
        chairOccupied={false}
        monitorMode={missedStage ? 'missed' : 'schedule'}
      />

      {/* Previous Patient finishing consultation & leaving right */}
      {patientExiting && (
        <div style={{position: 'absolute', bottom: 345, left: exitX, opacity: interpolate(frame, [36, 48], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <ClinicCharacter
            characterId="patient_m"
            action="walk"
            expression="happy"
            facing="right"
            scale={1.25}
          />
        </div>
      )}

      {/* Subtle Empty Chair Highlight when 11:15 passes */}
      {missedStage && (
        <div
          style={{
            position: 'absolute',
            bottom: 620,
            right: 255,
            background: '#FEF2F2',
            border: `3.5px solid ${COLORS.alertRed}`,
            color: '#B91C1C',
            borderRadius: 18,
            padding: '8px 18px',
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 800,
            fontSize: 22,
            boxShadow: '0 8px 18px rgba(239, 68, 68, 0.16)',
          }}
        >
          11:00 AM — No Show
        </div>
      )}

      {/* Doctor looking at schedule -> looking toward empty reception door -> softly reflecting */}
      <div style={{position: 'absolute', bottom: 345, left: 65}}>
        <ClinicCharacter
          characterId="doctor"
          action={
            frame < 65
              ? 'checkDiary'
              : lookingDoor
                ? 'lookDoor'
                : 'checkWatch'
          }
          expression={missedStage ? 'disappointed' : lookingDoor ? 'thinking' : 'neutral'}
          facing={lookingDoor ? 'right' : 'front'}
          isTalking={doctorTalking}
          scale={1.45}
        />
      </div>
    </AbsoluteFill>
  );
};
