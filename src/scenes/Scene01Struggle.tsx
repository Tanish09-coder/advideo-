import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';

interface Scene01Props {
  patientTalking: boolean;
}

export const Scene01Struggle: React.FC<Scene01Props> = ({patientTalking}) => {
  const frame = useCurrentFrame();

  // 0..85: Doctor finishes consulting Patient 1 (patient_m); patient_m walks toward reception to pay
  // 85..160: Receptionist writes bill manually; Patient 2 (riya) walks up & asks "Doctor, bill mil jayega?"
  // 160..270: Receptionist searches huge paper pile; papers fall from desk; Doctor looks toward reception frustrated
  const patient1WalkX = interpolate(frame, [20, 95], [310, 485], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const patient1Seated = frame < 20;
  const patient1Walking = frame >= 20 && frame < 95;

  const riyaWalkX = interpolate(frame, [75, 118], [920, 745], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const riyaVisible = frame >= 75;
  const riyaWalking = frame >= 75 && frame < 118;

  const isSearching = frame >= 155;
  const paperFall = interpolate(frame, [185, 240], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  const doctorFrustrated = frame >= 195;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicBillingBg
        messyDesk
        paperFallProgress={paperFall}
        clockMinDeg={interpolate(frame, [0, 270], [0, 40])}
      />

      {/* Doctor on left: finishes consultation, then looks toward messy reception frustrated */}
      <div style={{position: 'absolute', bottom: 345, left: 45}}>
        <BillingCharacter
          characterId="doctor"
          action={doctorFrustrated ? 'headShake' : frame < 40 ? 'welcome' : 'stand'}
          expression={doctorFrustrated ? 'frustrated' : 'neutral'}
          facing="right"
          scale={1.32}
        />
      </div>

      {/* Receptionist behind counter (lower z-index behind desk front!) */}
      <div style={{position: 'absolute', bottom: 590, left: 645}}>
        <BillingCharacter
          characterId="receptionist"
          action={isSearching ? 'digPapers' : 'writeBill'}
          expression={isSearching ? 'panicked' : 'neutral'}
          facing="left"
          scale={1.12}
        />
      </div>

      {/* Reception Desk Front Overlay */}
      <ReceptionDeskFrontOverlay />

      {/* Patient 1 (Rohit) finishing consultation & standing at left side of reception */}
      <div style={{position: 'absolute', bottom: patient1Seated ? 475 : 330, left: patient1WalkX}}>
        <BillingCharacter
          characterId="patient_m"
          action={patient1Seated ? 'sit' : patient1Walking ? 'walk' : 'stand'}
          expression="neutral"
          facing={patient1Seated ? 'left' : 'right'}
          scale={1.14}
        />
      </div>

      {/* Patient 2 (Riya) walking up to right side of reception asking for old bill */}
      {riyaVisible && (
        <div style={{position: 'absolute', bottom: 325, left: riyaWalkX}}>
          <BillingCharacter
            characterId="riya"
            action={riyaWalking ? 'walk' : 'stand'}
            expression="neutral"
            facing={riyaWalking ? 'left' : 'right'}
            isTalking={patientTalking}
            scale={1.14}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
