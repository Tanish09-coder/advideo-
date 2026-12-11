import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../constants/theme';

export const AppointmentReminderCall: React.FC<{
  patientName?: string;
  doctorName?: string;
  appointmentTime?: string;
}> = ({
  patientName = 'Riya',
  doctorName = "Dr. Sharma's Clinic",
  appointmentTime = 'Today • 11:00 AM',
}) => {
  const frame = useCurrentFrame();
  const pulse1 = (frame % 30) / 30;
  const pulse2 = ((frame + 15) % 30) / 30;

  return (
    <div style={{flex: 1, background: 'linear-gradient(180deg, #0F2744 0%, #164873 55%, #0D3B5E 100%)', color: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '36px 24px 42px', fontFamily: 'Poppins, sans-serif'}}>
      <div style={{textAlign: 'center'}}>
        <div style={{display: 'inline-block', background: 'rgba(0, 174, 239, 0.22)', border: '1.5px solid rgba(0, 174, 239, 0.6)', padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700, color: '#7DD3FC', marginBottom: 12}}>
          INCOMING REMINDER CALL
        </div>
        <div style={{fontSize: 27, fontWeight: 800, marginBottom: 4}}>{doctorName}</div>
        <div style={{fontSize: 17, color: '#BAE6FD', fontWeight: 600}}>Sure+ Appointment Alert</div>
      </div>

      <div style={{position: 'relative', width: 156, height: 156, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{position: 'absolute', width: 116 + pulse1 * 68, height: 116 + pulse1 * 68, borderRadius: '50%', border: '3px solid rgba(58, 181, 74, 0.65)', opacity: 1 - pulse1}} />
        <div style={{position: 'absolute', width: 116 + pulse2 * 68, height: 116 + pulse2 * 68, borderRadius: '50%', border: '3px solid rgba(0, 174, 239, 0.65)', opacity: 1 - pulse2}} />
        <div style={{width: 108, height: 108, borderRadius: '50%', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(0,0,0,0.28)'}}>
          <span style={{fontSize: 44, fontWeight: 900, color: COLORS.brandBlue}}>+</span>
        </div>
      </div>

      <div style={{width: '100%', background: 'rgba(255,255,255,0.12)', borderRadius: 18, padding: '14px 18px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.2)'}}>
        <div style={{fontSize: 15, color: '#E0F2FE', marginBottom: 4}}>Hi {patientName}, your visit is scheduled:</div>
        <div style={{fontSize: 21, fontWeight: 800, color: '#86EFAC'}}>{appointmentTime}</div>
      </div>

      <div style={{display: 'flex', gap: 60, alignItems: 'center'}}>
        <div style={{textAlign: 'center'}}>
          <div style={{width: 62, height: 62, borderRadius: '50%', background: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 6}}>✕</div>
          <span style={{fontSize: 13, opacity: 0.85}}>Dismiss</span>
        </div>
        <div style={{textAlign: 'center'}}>
          <div style={{width: 62, height: 62, borderRadius: '50%', background: COLORS.brandGreen, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 6, transform: `scale(${1 + Math.sin(frame * 0.3) * 0.08})`}}>📞</div>
          <span style={{fontSize: 13, fontWeight: 700, color: '#86EFAC'}}>Confirm</span>
        </div>
      </div>
    </div>
  );
};
