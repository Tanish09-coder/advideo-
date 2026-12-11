import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay, SurePlusGradientBg} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';
import {Smartphone} from '../components/Smartphone';
import {SurePlusBillingDashboard} from '../components/SurePlusBillingDashboard';
import {WhatsAppBillMessage} from '../components/WhatsAppBillMessage';
import {COLORS} from '../constants/theme';

export const Scene03Solution: React.FC<{doctorTalking: boolean}> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Scene 3 (~269 frames):
  // 0..135: Doctor opens Sure+ Billing Dashboard & generates digital bill ("Phir maine choose kiya Sure+!...")
  // 135..228: WhatsApp notification appears on patient's phone ("Aur patient ko turant WhatsApp par bill mil jaata hai...")
  // 228..269: Doctor notices how smoothly the process works and smiles
  const showPatientPhone = frame >= 135 && frame < 228;
  const showDoctorSmooth = frame >= 228;

  const phoneFade = spring({frame: Math.max(0, frame - 135), fps, config: {damping: 14, stiffness: 130}});
  const smoothFade = spring({frame: Math.max(0, frame - 228), fps, config: {damping: 14, stiffness: 130}});

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {!showPatientPhone && !showDoctorSmooth && (
        <AbsoluteFill>
          <ClinicBillingBg messyDesk={false} surePlusScreen clockMinDeg={180} />
          <div style={{position: 'absolute', top: 105, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <SurePlusBillingDashboard delayFrames={6} clickFrame={64} />
          </div>
          <div style={{position: 'absolute', bottom: 345, left: 65}}>
            <BillingCharacter characterId="doctor" action="typeComputer" expression="happy" facing="right" isTalking={doctorTalking} scale={1.38} />
          </div>
        </AbsoluteFill>
      )}

      {showPatientPhone && (
        <AbsoluteFill style={{opacity: phoneFade}}>
          <SurePlusGradientBg />
          <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: COLORS.brandGreen, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 34px', fontFamily: 'Poppins, sans-serif', fontSize: 29, fontWeight: 800, boxShadow: '0 10px 24px rgba(58, 181, 74, 0.24)'}}>
              Instant Digital Bill on WhatsApp
            </div>
          </div>
          <div style={{position: 'absolute', top: 225, right: 72}}>
            <Smartphone width={455} height={815} entranceDelay={135} tiltDeg={-1.5}>
              <WhatsAppBillMessage patientName="Riya" amount="₹500" delayFrames={146} />
            </Smartphone>
          </div>
          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <BillingCharacter characterId="riya" action="holdPhone" expression="happy" facing="right" scale={1.48} />
          </div>
        </AbsoluteFill>
      )}

      {showDoctorSmooth && (
        <AbsoluteFill style={{opacity: smoothFade}}>
          <ClinicBillingBg messyDesk={false} surePlusScreen clockMinDeg={190} />
          <div style={{position: 'absolute', bottom: 485, left: 305}}>
            <BillingCharacter characterId="waiting_elder" action="sit" expression="happy" facing="left" scale={1.06} />
          </div>
          <div style={{position: 'absolute', bottom: 590, left: 645}}>
            <BillingCharacter characterId="receptionist" action="typeComputer" expression="happy" facing="left" scale={1.12} />
          </div>
          <ReceptionDeskFrontOverlay />
          <div style={{position: 'absolute', bottom: 345, left: 45}}>
            <BillingCharacter characterId="doctor" action="welcome" expression="satisfied" facing="right" isTalking={doctorTalking} scale={1.36} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
