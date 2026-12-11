import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';

export const Scene02Frustration: React.FC<{doctorTalking: boolean}> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const clockMinDeg = interpolate(frame, [0, 143], [50, 165], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const checkingClock = frame < 68;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicBillingBg messyDesk paperFallProgress={1} clockMinDeg={clockMinDeg} />

      <div style={{position: 'absolute', bottom: 485, left: 295}}>
        <BillingCharacter characterId="waiting_elder" action="sit" expression="neutral" facing="left" scale={1.06} phaseOffset={15} />
      </div>

      <div style={{position: 'absolute', bottom: 590, left: 645}}>
        <BillingCharacter characterId="receptionist" action="digPapers" expression="panicked" facing="left" scale={1.12} phaseOffset={22} />
      </div>

      <ReceptionDeskFrontOverlay />

      <div style={{position: 'absolute', bottom: 325, left: 695}}>
        <BillingCharacter characterId="riya" action="checkWatch" expression="frustrated" facing="left" scale={1.14} />
      </div>

      <div style={{position: 'absolute', bottom: 345, left: 45}}>
        <BillingCharacter
          characterId="doctor"
          action={checkingClock ? 'checkWatch' : 'headShake'}
          expression="frustrated"
          facing={checkingClock ? 'front' : 'right'}
          isTalking={doctorTalking}
          scale={1.34}
        />
      </div>
    </AbsoluteFill>
  );
};
