import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';

export const Scene02Frustration: React.FC = () => {
  const frame = useCurrentFrame();

  // 0..180 (9-15s):
  // - Doctor ready for next patient (checks watch/clock, looks at messy reception, shakes head)
  // - Receptionist still frantically digging through papers!
  const clockMinDeg = interpolate(frame, [0, 180], [45, 165], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const checkingClock = frame < 85;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicBillingBg
        messyDesk
        paperFallProgress={1}
        clockMinDeg={clockMinDeg}
      />

      {/* Next patient waiting seated cleanly on chair */}
      <div style={{position: 'absolute', bottom: 485, left: 295}}>
        <BillingCharacter
          characterId="waiting_elder"
          action="sit"
          expression="neutral"
          facing="left"
          scale={1.06}
          phaseOffset={15}
        />
      </div>

      {/* Receptionist still buried in messy papers behind desk */}
      <div style={{position: 'absolute', bottom: 590, left: 645}}>
        <BillingCharacter
          characterId="receptionist"
          action="digPapers"
          expression="panicked"
          facing="left"
          scale={1.12}
          phaseOffset={22}
        />
      </div>

      <ReceptionDeskFrontOverlay />

      {/* Patient waiting at reception looking impatient */}
      <div style={{position: 'absolute', bottom: 325, left: 695}}>
        <BillingCharacter
          characterId="riya"
          action="checkWatch"
          expression="frustrated"
          facing="left"
          scale={1.14}
        />
      </div>

      {/* Doctor checks clock then looks at messy reception and shakes his head */}
      <div style={{position: 'absolute', bottom: 345, left: 45}}>
        <BillingCharacter
          characterId="doctor"
          action={checkingClock ? 'checkWatch' : 'headShake'}
          expression="frustrated"
          facing={checkingClock ? 'front' : 'right'}
          scale={1.34}
        />
      </div>
    </AbsoluteFill>
  );
};
