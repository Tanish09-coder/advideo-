import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';
import {COLORS} from '../constants/theme';

export const Scene04Transformation: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 0..270 (25-34s):
  // - Same clinic, now super organized!
  // - Receptionist generates bill smoothly on Sure+ (zero paper searching)
  // - Patient receives bill on WhatsApp right on phone & walks out happily
  // - Doctor comfortably continues consultation, glances at reception, and gives a satisfied smile!
  const bannerPop = spring({frame: Math.max(0, frame - 6), fps, config: {damping: 13, stiffness: 130}});
  const billSent = frame >= 65;
  const patientWalkOutX = interpolate(frame, [130, 225], [560, 960], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const doctorGlancesReception = frame >= 150;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <ClinicBillingBg
        messyDesk={false}
        surePlusScreen
        clockMinDeg={interpolate(frame, [0, 270], [200, 260])}
      />

      {/* Clean Top Status Pill */}
      <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${bannerPop})`}}>
        <div style={{background: COLORS.brandGreen, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 34px', fontFamily: 'Poppins, sans-serif', fontSize: 29, fontWeight: 800, boxShadow: '0 10px 24px rgba(58, 181, 74, 0.24)'}}>
          ✓ Fast Digital Billing • Zero Paper Mess
        </div>
      </div>

      {/* Patient seated comfortably with Doctor */}
      <div style={{position: 'absolute', bottom: 485, left: 305}}>
        <BillingCharacter
          characterId="waiting_elder"
          action="sit"
          expression="happy"
          facing="left"
          scale={1.06}
        />
      </div>

      {/* Doctor calmly consulting, then glancing toward reception with a satisfied smile */}
      <div style={{position: 'absolute', bottom: 345, left: 35}}>
        <BillingCharacter
          characterId="doctor"
          action={doctorGlancesReception ? 'stand' : 'welcome'}
          expression="satisfied"
          facing="right"
          scale={1.32}
        />
      </div>

      {/* Receptionist generating bill cleanly through Sure+ behind desk */}
      <div style={{position: 'absolute', bottom: 590, left: 645}}>
        <BillingCharacter
          characterId="receptionist"
          action="typeComputer"
          expression="happy"
          facing="left"
          scale={1.12}
        />
      </div>

      <ReceptionDeskFrontOverlay />

      {/* Floating WhatsApp Bill Sent Pop cleanly above reception desk */}
      {billSent && frame < 155 && (
        <div
          style={{
            position: 'absolute',
            bottom: 1090,
            right: 95,
            background: '#DCF8C6',
            border: `3.5px solid ${COLORS.brandGreen}`,
            borderRadius: 18,
            padding: '10px 18px',
            fontFamily: 'Poppins, sans-serif',
            fontSize: 21,
            fontWeight: 800,
            color: '#15803D',
            boxShadow: '0 8px 18px rgba(0,0,0,0.12)',
          }}
        >
          ✓ Bill Sent on WhatsApp!
        </div>
      )}

      {/* Patient at reception receiving bill on phone and walking out smiling */}
      {frame < 225 && (
        <div style={{position: 'absolute', bottom: 325, left: frame < 130 ? 575 : patientWalkOutX}}>
          <BillingCharacter
            characterId="patient_m"
            action={frame < 130 ? 'holdPhone' : 'walk'}
            expression="happy"
            facing="right"
            scale={1.14}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
