import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';

interface Scene01Props {
  doctorTalking: boolean;
  patientTalking: boolean;
}

export const Scene01Struggle: React.FC<Scene01Props> = ({doctorTalking, patientTalking}) => {
  const frame = useCurrentFrame();

  // Synchronized to 329-frame voiced Scene 1:
  // 0..100: Consultation finishes, Rohit walks to reception, Neha writes bill manually
  // 100..225: Riya walks up & asks "Doctor, mera purana bill mil jayega?" (frame 153..229)
  // 225..329: Neha digs through messy paper pile, sheets fall off desk, Doctor frustrated
  const patient1WalkX = interpolate(frame, [28, 105], [310, 485], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const patient1Seated = frame < 28;
  const patient1Walking = frame >= 28 && frame < 105;

  const riyaWalkX = interpolate(frame, [105, 148], [920, 745], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const riyaVisible = frame >= 105;
  const riyaWalking = frame >= 105 && frame < 148;

  const isSearching = frame >= 220;
  const paperFall = interpolate(frame, [242, 298], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  const doctorFrustrated = frame >= 235;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicBillingBg
        messyDesk
        paperFallProgress={paperFall}
        clockMinDeg={interpolate(frame, [0, 329], [0, 45])}
      />

      <div style={{position: 'absolute', bottom: 345, left: 45}}>
        <BillingCharacter
          characterId="doctor"
          action={doctorFrustrated ? 'headShake' : frame < 45 ? 'welcome' : 'stand'}
          expression={doctorFrustrated ? 'frustrated' : 'neutral'}
          facing="right"
          isTalking={doctorTalking}
          scale={1.32}
        />
      </div>

      <div style={{position: 'absolute', bottom: 590, left: 645}}>
        <BillingCharacter
          characterId="receptionist"
          action={isSearching ? 'digPapers' : 'writeBill'}
          expression={isSearching ? 'panicked' : 'neutral'}
          facing="left"
          scale={1.12}
        />
      </div>

      <ReceptionDeskFrontOverlay />

      <div style={{position: 'absolute', bottom: patient1Seated ? 475 : 330, left: patient1WalkX}}>
        <BillingCharacter
          characterId="patient_m"
          action={patient1Seated ? 'sit' : patient1Walking ? 'walk' : 'stand'}
          expression="neutral"
          facing={patient1Seated ? 'left' : 'right'}
          scale={1.14}
        />
      </div>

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
