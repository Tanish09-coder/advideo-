import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ClinicBillingBg, ReceptionDeskFrontOverlay, SurePlusGradientBg} from '../assets/backgrounds/ClinicBillingBg';
import {BillingCharacter} from '../components/BillingCharacter';
import {Smartphone} from '../components/Smartphone';
import {SurePlusBillingDashboard} from '../components/SurePlusBillingDashboard';
import {WhatsAppBillMessage} from '../components/WhatsAppBillMessage';
import {COLORS} from '../constants/theme';

interface Scene03Props {
  doctorTalking: boolean;
}

export const Scene03Solution: React.FC<Scene03Props> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 0..135 (15-19.5s): Doctor opens computer, Sure+ Dashboard appears, generates digital consultation bill!
  // 135..245 (19.5-23.2s): WhatsApp notification pops on Patient's phone -> Patient opens bill and smiles!
  // 245..300 (23.2-25.0s): Doctor notices how smoothly the process works and smiles brightly!
  const showPatientPhone = frame >= 135 && frame < 245;
  const showDoctorSmooth = frame >= 245;

  const phoneFade = spring({frame: Math.max(0, frame - 135), fps, config: {damping: 14, stiffness: 130}});
  const smoothFade = spring({frame: Math.max(0, frame - 245), fps, config: {damping: 14, stiffness: 130}});

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* BEAT 1: Doctor opens computer -> Sure+ Dashboard generates Digital Consultation Bill */}
      {!showPatientPhone && !showDoctorSmooth && (
        <AbsoluteFill>
          <ClinicBillingBg messyDesk={false} surePlusScreen clockMinDeg={180} />

          <div style={{position: 'absolute', top: 105, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <SurePlusBillingDashboard delayFrames={8} clickFrame={68} />
          </div>

          <div style={{position: 'absolute', bottom: 345, left: 65}}>
            <BillingCharacter
              characterId="doctor"
              action="typeComputer"
              expression="happy"
              facing="right"
              isTalking={doctorTalking}
              scale={1.38}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 2: Patient receives WhatsApp Bill Notification, opens it and smiles */}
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
              <WhatsAppBillMessage patientName="Riya" amount="₹500" delayFrames={148} />
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <BillingCharacter
              characterId="riya"
              action="holdPhone"
              expression="happy"
              facing="right"
              scale={1.48}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 3: Doctor notices how smoothly the process works */}
      {showDoctorSmooth && (
        <AbsoluteFill style={{opacity: smoothFade}}>
          <ClinicBillingBg messyDesk={false} surePlusScreen clockMinDeg={190} />

          <div style={{position: 'absolute', bottom: 485, left: 305}}>
            <BillingCharacter
              characterId="waiting_elder"
              action="sit"
              expression="happy"
              facing="left"
              scale={1.06}
            />
          </div>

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

          <div style={{position: 'absolute', bottom: 345, left: 45}}>
            <BillingCharacter
              characterId="doctor"
              action="welcome"
              expression="satisfied"
              facing="right"
              scale={1.36}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
