import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HomeLivingInteractiveBg, SurePlusGradientBg} from '../assets/backgrounds/MovieBackgrounds';
import {AppointmentReminderCall} from '../components/AppointmentReminder';
import {MovieCharacter} from '../components/MovieCharacter';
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

  // Problem phase: Riya walks briskly across room (0..24), spots calendar, gasps (24..solutionStart)
  const walkDone = frame >= 24;
  const riyaWalkX = interpolate(frame, [0, 24], [80, 340], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const calendarShake = walkDone && !isSolution ? Math.sin(frame * 0.9) * 5 : 0;

  // Solution phase: First 36 frames (1.2s) Riya walks to table & reaches for ringing phone!
  const reachFrames = 32;
  const pickedUp = solLocal >= reachFrames;
  const showWhatsApp = solLocal >= 65;

  const solRiyaX = interpolate(solLocal, [0, reachFrames], [360, 520], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const reachProg = interpolate(solLocal, [14, reachFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Zoom into crisp Sure+ Phone UI right after she picks up the phone
  const zoomInUI = solLocal >= 36;
  const uiFade = spring({
    frame: Math.max(0, solLocal - 36),
    fps,
    config: {damping: 14, stiffness: 130},
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* LIVING ROOM CONTINUOUS SET (Problem + Reaching for Ringing Phone) */}
      {!zoomInUI && (
        <AbsoluteFill>
          <HomeLivingInteractiveBg
            showPhoneOnTable={!pickedUp}
            phoneRing={isSolution && !pickedUp}
          />

          {/* Wall Calendar */}
          <div style={{position: 'absolute', top: 230, right: 85, transform: `rotate(${calendarShake}deg)`}}>
            <div style={{width: 265, background: '#FFFFFF', borderRadius: 24, border: `4.5px solid ${COLORS.ink}`, overflow: 'hidden', boxShadow: '0 14px 28px rgba(15, 23, 42, 0.16)'}}>
              <div style={{background: COLORS.alertRed, color: '#FFFFFF', padding: '12px 16px', fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 23, textAlign: 'center'}}>
                TODAY • 4:30 PM
              </div>
              <div style={{padding: '16px', textAlign: 'center'}}>
                <div style={{fontFamily: 'Poppins, sans-serif', fontSize: 52, fontWeight: 900, color: COLORS.ink, lineHeight: 1}}>14</div>
                <div style={{marginTop: 8, background: COLORS.alertSoft, color: '#B91C1C', borderRadius: 12, padding: '6px 10px', fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 20}}>
                  Doctor Visit!
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: 345,
              left: isSolution ? solRiyaX : riyaWalkX,
            }}
          >
            <MovieCharacter
              characterId="riya"
              action={
                !isSolution
                  ? walkDone
                    ? 'handOnHead'
                    : 'walk'
                  : pickedUp
                    ? 'holdPhone'
                    : solLocal < 14
                      ? 'walk'
                      : 'reachPhone'
              }
              expression={!isSolution ? (walkDone ? 'shocked' : 'neutral') : 'relieved'}
              facing={!isSolution ? (walkDone ? 'front' : 'right') : 'right'}
              reachProgress={reachProg}
              isTalking={riyaTalking}
              scale={1.58}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* FOREGROUND SURE+ CALL & WHATSAPP SOLUTION VIEW */}
      {zoomInUI && (
        <AbsoluteFill style={{opacity: uiFade}}>
          <SurePlusGradientBg />

          <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: COLORS.brandBlue, color: '#FFFFFF', border: `4px solid ${COLORS.ink}`, borderRadius: 999, padding: '12px 34px', fontFamily: 'Poppins, sans-serif', fontSize: 29, fontWeight: 800, boxShadow: '0 10px 24px rgba(0, 114, 188, 0.22)'}}>
              Sure+ Call & WhatsApp Reminders
            </div>
          </div>

          <div style={{position: 'absolute', top: 225, right: 72}}>
            <Smartphone
              width={455}
              height={815}
              ringing={!showWhatsApp}
              entranceDelay={solutionStartFrame + 36}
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
                  title="Namaste Riya! Reminder"
                  lines={[
                    'Aaj aapka appointment Dr. Sharma ke clinic par 4:30 PM baje hai.',
                    'Confirm karne ke liye 1 reply karein.',
                  ]}
                  attachmentTitle="Today, 4:30 PM"
                  attachmentMeta="Dr. Sharma • City Clinic"
                  attachmentType="reminder"
                  delayFrames={solutionStartFrame + 66}
                />
              )}
            </Smartphone>
          </div>

          <div style={{position: 'absolute', bottom: 325, left: 45}}>
            <MovieCharacter
              characterId="riya"
              action="holdPhone"
              expression="happy"
              facing="right"
              scale={1.48}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
