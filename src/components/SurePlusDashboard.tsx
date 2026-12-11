import React from 'react';
import {Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

export const SurePlusDashboard: React.FC<{delayFrames?: number}> = ({delayFrames = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const pop = spring({frame: Math.max(0, frame - delayFrames), fps, config: {damping: 13, stiffness: 130}});
  const rowPop = spring({frame: Math.max(0, frame - delayFrames - 12), fps, config: {damping: 14, stiffness: 140}});

  return (
    <div
      style={{
        width: 820,
        background: '#1E293B',
        borderRadius: 30,
        border: `5px solid ${COLORS.ink}`,
        padding: 18,
        boxShadow: '0 24px 54px rgba(15, 23, 42, 0.25)',
        transform: `scale(${pop})`,
        fontFamily: 'Poppins, sans-serif',
      }}
    >
      <div style={{background: '#F8FAFC', borderRadius: 20, overflow: 'hidden', padding: '24px 28px'}}>
        {/* Dashboard Header with Sure+ Logo */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottom: '2px solid #E2E8F0'}}>
          <div style={{width: 240, height: 74, overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
            <Img src={staticFile('logo/sureplus-logo.jpg')} style={{width: 240, height: 240, objectFit: 'cover'}} />
          </div>
          <div style={{background: COLORS.brandSoftBlue, color: COLORS.brandBlue, padding: '8px 18px', borderRadius: 999, fontSize: 18, fontWeight: 800}}>
            Today's Appointment Schedule
          </div>
        </div>

        {/* Appointment Rows */}
        {[
          {time: '10:30 AM', patient: 'Rohit K.', status: 'Completed', badgeBg: '#DCFCE7', badgeText: '#15803D'},
          {time: '11:00 AM', patient: 'Riya S. (Upcoming)', status: 'Call + WhatsApp Reminder Sent ✓', badgeBg: '#DBEAFE', badgeText: COLORS.brandBlue, highlight: true},
          {time: '11:30 AM', patient: 'Meera D.', status: 'Reminder Scheduled', badgeBg: '#F1F5F9', badgeText: '#475569'},
        ].map((row, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: row.highlight ? '#FFFFFF' : '#F8FAFC',
              border: row.highlight ? `3px solid ${COLORS.brandCyan}` : '2px solid #E2E8F0',
              borderRadius: 16,
              padding: '16px 20px',
              marginBottom: idx < 2 ? 14 : 0,
              transform: row.highlight ? `scale(${0.94 + 0.06 * rowPop})` : 'none',
              boxShadow: row.highlight ? '0 10px 24px rgba(0, 174, 239, 0.16)' : 'none',
            }}
          >
            <div>
              <div style={{fontSize: 18, fontWeight: 800, color: COLORS.brandNavy}}>{row.time} — {row.patient}</div>
            </div>
            <div style={{background: row.badgeBg, color: row.badgeText, fontSize: 16, fontWeight: 800, padding: '7px 14px', borderRadius: 10}}>
              {row.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
