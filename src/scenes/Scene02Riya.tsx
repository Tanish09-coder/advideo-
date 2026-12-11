import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HomeLivingBg, SurePlusGradientBg} from '../assets/backgrounds/CartoonBackgrounds';
import {AppointmentReminderCall} from '../components/AppointmentReminder';
import {Character} from '../components/Character';
import {Smartphone} from '../components/Smartphone';
import {WhatsAppMessage} from '../components/WhatsAppMessage';
import {COLORS} from '../constants/theme';

interface Scene02Props {
  solutionStartFrame: number;
  riyaTalking: boolean;
}

export const Scene02Riya: React.FC<Scene02Props> = ({solutionStartFrame, riyaTalking}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isSolution = frame >= solutionStartFrame;
  const solLocal = Math.max(0, frame - solutionStartFrame);

  // Problem phase: first half busy, then notices calendar & gasps
  const realizeFrame = 28;
  const hasRealized = frame >= realizeFrame;

  const calendarShake = hasRealized && !isSolution ? Math.sin(frame * 0.9) * 5 : 0;
  const gaspPop = spring({
    frame: Math.max(0, frame - realizeFrame),
    fps,
    config: {damping: 10, stiffness: 180},
  });

  const solTransition = spring({
    frame: solLocal,
    fps,
    config: {damping: 14, stiffness: 120},
  });

  // Switch inside solution between Call Reminder and WhatsApp Reminder
  const showWhatsApp = solLocal >= 65;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* PROBLEM PHASE */}
      {!isSolution && (
        <AbsoluteFill>
          <HomeLivingBg />

          {/* Wall Calendar showing missed appointment */}
          <div
            style={{
              position: 'absolute',
              top: 230,
              right: 85,
              transform: `rotate(${calendarShake}deg)`,
            }}
          >
            <div
              style={{
                width: 270,
                background: '#FFFFFF',
                borderRadius: 24,
                border: `4.5px solid ${COLORS.ink}`,
                overflow: 'hidden',
                boxShadow: '0 14px 28px rgba(15, 23, 42, 0.16)',
              }}
            >
              <div
                style={{
                  background: COLORS.alertRed,
                  color: '#FFFFFF',
                  padding: '12px 16px',
                  fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                  fontWeight: 800,
                  fontSize: 24,
                  textAlign: 'center',
                }}
              >
                TODAY • 4:30 PM
              </div>
              <div style={{padding: '18px 16px', textAlign: 'center'}}>
                <div
                  style={{
                    fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                    fontSize: 54,
                    fontWeight: 900,
                    color: COLORS.ink,
                    lineHeight: 1,
                  }}
                >
                  14
                </div>
                <div
                  style={{
                    marginTop: 10,
                    background: COLORS.alertSoft,
                    color: '#B91C1C',
                    borderRadius: 12,
                    padding: '6px 10px',
                    fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                    fontWeight: 800,
                    fontSize: 20,
                  }}
                >
                  Doctor Visit!
                </div>
              </div>
            </div>
          </div>

          {/* Speech/Shock Indicator when Riya forgets */}
          {hasRealized && (
            <div
              style={{
                position: 'absolute',
                top: 525,
                right: 72,
                transform: `scale(${gaspPop})`,
                background: '#FEF2F2',
                border: `4px solid ${COLORS.alertRed}`,
                borderRadius: 24,
                padding: '12px 24px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 30,
                fontWeight: 800,
                color: '#B91C1C',
                boxShadow: '0 8px 18px rgba(239, 68, 68, 0.2)',
              }}
            >
              ! Forgot Appointment !
            </div>
          )}

          {/* Riya Character */}
          <div
            style={{
              position: 'absolute',
              bottom: 340,
              left: '50%',
              transform: 'translateX(-55%)',
            }}
          >
            <Character
              characterId="riya"
              expression={hasRealized ? 'shocked' : 'neutral'}
              pose={hasRealized ? 'handOnHead' : 'busy'}
              isTalking={riyaTalking}
              lookDir={hasRealized ? 1 : -1}
              scale={1.82}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* SOLUTION PHASE: SURE+ CALL & WHATSAPP REMINDER */}
      {isSolution && (
        <AbsoluteFill
          style={{
            opacity: solTransition,
            transform: `translateY(${interpolate(solTransition, [0, 1], [60, 0])}px)`,
          }}
        >
          <SurePlusGradientBg />

          {/* Solution Pill Header */}
          <div
            style={{
              position: 'absolute',
              top: 100,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                background: COLORS.brandBlue,
                color: '#FFFFFF',
                border: `4px solid ${COLORS.ink}`,
                borderRadius: 999,
                padding: '12px 34px',
                fontFamily: 'Poppins, Plus Jakarta Sans, sans-serif',
                fontSize: 30,
                fontWeight: 800,
                boxShadow: '0 10px 24px rgba(0, 114, 188, 0.22)',
              }}
            >
              Sure+ Call & WhatsApp Reminders
            </div>
          </div>

          {/* Smartphone Mockup centered upper-right */}
          <div style={{position: 'absolute', top: 225, right: 78}}>
            <Smartphone
              width={450}
              height={810}
              ringing={!showWhatsApp && solLocal < 50}
              entranceDelay={solutionStartFrame + 4}
              tiltDeg={1.5}
            >
              {!showWhatsApp ? (
                <AppointmentReminderCall
                  patientName="Riya"
                  doctorName="Dr. Sharma's Clinic"
                  appointmentTime="Today • 4:30 PM"
                />
              ) : (
                <WhatsAppMessage
                  badgeText="Appointment Reminder"
                  title="Hi Riya! Friendly Reminder"
                  lines={[
                    'Your appointment at Dr. Sharma\'s Clinic is scheduled for today at 4:30 PM.',
                    'Reply 1 to confirm your visit.',
                  ]}
                  attachmentTitle="Today, 4:30 PM"
                  attachmentMeta="Dr. Sharma • General Clinic"
                  attachmentType="reminder"
                  delayFrames={solutionStartFrame + 66}
                />
              )}
            </Smartphone>
          </div>

          {/* Relieved Riya on left holding phone */}
          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <Character
              characterId="riya"
              expression="relieved"
              pose="holdingPhone"
              prop="phone"
              lookDir={1}
              scale={1.55}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
