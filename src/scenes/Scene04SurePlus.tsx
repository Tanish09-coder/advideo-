import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DoctorConsultationCabinBg, SurePlusGradientBg} from '../assets/backgrounds/ClinicStoryBackgrounds';
import {AppointmentReminderCall} from '../components/AppointmentReminder';
import {ClinicCharacter} from '../components/ClinicCharacter';
import {Smartphone} from '../components/Smartphone';
import {SurePlusDashboard} from '../components/SurePlusDashboard';
import {WhatsAppMessage} from '../components/WhatsAppMessage';
import {COLORS} from '../constants/theme';

interface Scene04Props {
  doctorTalking: boolean;
}

export const Scene04SurePlus: React.FC<Scene04Props> = ({doctorTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Beat 1 (0..108 frames / 0..3.6s): Doctor's computer screen displays Sure+ Appointment Dashboard!
  // Beat 2 (108..268 frames / 3.6..8.9s): Patient receives Call Reminder (108..182), then WhatsApp Reminder (182..268)
  const showPatientPhone = frame >= 108;
  const phoneFade = spring({frame: Math.max(0, frame - 108), fps, config: {damping: 14, stiffness: 130}});
  const showWhatsApp = frame >= 182;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* BEAT 1: Sure+ Logo & Illustrative Appointment Dashboard on Doctor's Screen */}
      {!showPatientPhone && (
        <AbsoluteFill>
          <DoctorConsultationCabinBg
            clockHourDeg={300}
            clockMinDeg={0}
            chairOccupied={false}
            monitorMode="sureplus"
          />

          {/* Zoomed Sure+ Dashboard Overlay */}
          <div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <SurePlusDashboard delayFrames={6} />
          </div>

          <div style={{position: 'absolute', bottom: 340, left: 85}}>
            <ClinicCharacter
              characterId="doctor"
              action="welcome"
              expression="hopeful"
              facing="right"
              isTalking={doctorTalking}
              scale={1.42}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 2: Patient Smartphone receiving Call Reminder + WhatsApp Reminder */}
      {showPatientPhone && (
        <AbsoluteFill style={{opacity: phoneFade}}>
          <SurePlusGradientBg />

          <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: COLORS.brandBlue, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 34px', fontFamily: 'Poppins, sans-serif', fontSize: 29, fontWeight: 800, boxShadow: '0 10px 24px rgba(0, 114, 188, 0.24)'}}>
              Call & WhatsApp Appointment Reminders
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 72}}>
            <Smartphone
              width={455}
              height={815}
              ringing={!showWhatsApp}
              entranceDelay={108}
              tiltDeg={1.5}
            >
              {!showWhatsApp ? (
                <AppointmentReminderCall
                  patientName="Riya"
                  doctorName="Dr. Sharma's Clinic"
                  appointmentTime="Today • 11:00 AM"
                />
              ) : (
                <WhatsAppMessage
                  badgeText="Appointment Reminder"
                  title="Namaste Riya! Friendly Reminder"
                  lines={[
                    'Aaj aapka appointment Dr. Sharma ke clinic par 11:00 AM baje hai.',
                    'Please samay par pahunchein.',
                  ]}
                  attachmentTitle="Today, 11:00 AM"
                  attachmentMeta="Dr. Sharma • City Clinic"
                  delayFrames={184}
                />
              )}
            </Smartphone>
          </div>

          {/* Patient noticing reminder & checking appointment details */}
          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <ClinicCharacter
              characterId="riya"
              action="holdPhone"
              expression="relieved"
              facing="right"
              scale={1.48}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
