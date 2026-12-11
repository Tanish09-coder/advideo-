import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

export const WhatsAppBillMessage: React.FC<{
  patientName?: string;
  amount?: string;
  delayFrames?: number;
}> = ({patientName = 'Riya', amount = '₹500', delayFrames = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const localF = Math.max(0, frame - delayFrames);
  const msgPop = spring({frame: localF, fps, config: {damping: 14, stiffness: 150}});
  const msgY = interpolate(msgPop, [0, 1], [34, 0]);

  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', background: COLORS.whatsappChatBg, fontFamily: 'Poppins, sans-serif'}}>
      <div style={{background: COLORS.whatsappGreen, color: '#FFFFFF', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12}}>
        <div style={{width: 44, height: 44, borderRadius: '50%', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 22, color: COLORS.brandBlue, border: `2px solid ${COLORS.brandGreen}`}}>
          S+
        </div>
        <div>
          <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
            <span style={{fontWeight: 700, fontSize: 19}}>Dr. Sharma's Clinic</span>
            <span style={{width: 18, height: 18, borderRadius: '50%', background: COLORS.whatsappLight, color: '#FFFFFF', fontSize: 11, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>✓</span>
          </div>
          <div style={{fontSize: 13, opacity: 0.85}}>Official Sure+ Billing</div>
        </div>
      </div>

      <div style={{display: 'flex', justifyContent: 'center', marginTop: 14}}>
        <div style={{background: '#D9EDF7', color: '#334155', fontSize: 13, fontWeight: 600, padding: '5px 14px', borderRadius: 12}}>Today</div>
      </div>

      <div style={{padding: '18px', transform: `translateY(${msgY}px) scale(${0.92 + 0.08 * msgPop})`, opacity: msgPop}}>
        <div style={{background: '#FFFFFF', borderRadius: '6px 18px 18px 18px', padding: '16px 18px', boxShadow: '0 3px 10px rgba(0,0,0,0.08)', borderLeft: `5px solid ${COLORS.brandGreen}`}}>
          <div style={{display: 'inline-block', background: COLORS.brandSoftGreen, color: COLORS.brandGreen, fontSize: 13, fontWeight: 800, padding: '4px 10px', borderRadius: 8, marginBottom: 8}}>
            DIGITAL BILL
          </div>
          <div style={{fontSize: 19, fontWeight: 800, color: COLORS.brandNavy, marginBottom: 8}}>
            Thank you, {patientName}!
          </div>
          <div style={{fontSize: 16, lineHeight: 1.45, color: '#334155', marginBottom: 8, fontWeight: 500}}>
            Your clinic consultation bill is ready and saved on WhatsApp.
          </div>

          <div style={{marginTop: 10, background: '#F1F5F9', borderRadius: 12, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, border: '1.5px solid #CBD5E1'}}>
            <div style={{width: 42, height: 42, borderRadius: 10, background: COLORS.brandGreen, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 20}}>
              ₹
            </div>
            <div>
              <div style={{fontSize: 16, fontWeight: 700, color: COLORS.brandNavy}}>Consultation Bill • {amount}</div>
              <div style={{fontSize: 13, color: '#64748B', fontWeight: 600}}>Paid • Sure+ Digital Receipt</div>
            </div>
          </div>

          <div style={{textAlign: 'right', fontSize: 12, color: '#64748B', marginTop: 8, fontWeight: 600}}>10:18 AM ✓✓</div>
        </div>
      </div>
    </div>
  );
};
