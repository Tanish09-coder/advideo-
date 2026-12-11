import React from 'react';
import {Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

export const SurePlusBillingDashboard: React.FC<{
  delayFrames?: number;
  clickFrame?: number;
}> = ({delayFrames = 0, clickFrame = 42}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const pop = spring({frame: Math.max(0, frame - delayFrames), fps, config: {damping: 13, stiffness: 130}});
  const clicked = frame >= clickFrame;
  const sentPop = spring({frame: Math.max(0, frame - clickFrame), fps, config: {damping: 12, stiffness: 160}});

  return (
    <div
      style={{
        width: 840,
        background: '#1E293B',
        borderRadius: 30,
        border: `5px solid ${COLORS.ink}`,
        padding: 18,
        boxShadow: '0 24px 54px rgba(15, 23, 42, 0.25)',
        transform: `scale(${pop})`,
        fontFamily: 'Poppins, sans-serif',
      }}
    >
      <div style={{background: '#F8FAFC', borderRadius: 20, padding: '24px 28px'}}>
        {/* Header with official Sure+ logo */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, paddingBottom: 14, borderBottom: '2px solid #E2E8F0'}}>
          <div style={{width: 230, height: 70, overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
            <Img src={staticFile('logo/sureplus-logo.jpg')} style={{width: 230, height: 230, objectFit: 'cover'}} />
          </div>
          <div style={{background: COLORS.brandSoftBlue, color: COLORS.brandBlue, padding: '8px 18px', borderRadius: 999, fontSize: 18, fontWeight: 800}}>
            Digital Billing
          </div>
        </div>

        {/* Illustrative Consultation Bill Form */}
        <div style={{background: '#FFFFFF', border: '2px solid #E2E8F0', borderRadius: 18, padding: '18px 22px', marginBottom: 18}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
            <span style={{fontSize: 18, color: '#64748B', fontWeight: 600}}>Patient</span>
            <span style={{fontSize: 20, color: COLORS.brandNavy, fontWeight: 800}}>Riya S.</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 10}}>
            <span style={{fontSize: 18, color: '#64748B', fontWeight: 600}}>Service</span>
            <span style={{fontSize: 19, color: COLORS.brandNavy, fontWeight: 700}}>Doctor Consultation</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '2px dashed #CBD5E1'}}>
            <span style={{fontSize: 20, color: COLORS.brandNavy, fontWeight: 800}}>Total Amount</span>
            <span style={{fontSize: 26, color: COLORS.brandGreen, fontWeight: 900}}>₹ 500</span>
          </div>
        </div>

        {/* Action Button -> Generated & Sent Confirmation */}
        {!clicked ? (
          <div
            style={{
              background: `linear-gradient(135deg, ${COLORS.brandCyan}, ${COLORS.brandBlue})`,
              color: '#FFFFFF',
              textAlign: 'center',
              fontSize: 22,
              fontWeight: 800,
              padding: '15px 24px',
              borderRadius: 16,
              border: `3px solid ${COLORS.ink}`,
            }}
          >
            Generate & Send Digital Bill →
          </div>
        ) : (
          <div
            style={{
              transform: `scale(${0.92 + 0.08 * sentPop})`,
              background: COLORS.brandSoftGreen,
              border: `3px solid ${COLORS.brandGreen}`,
              color: '#15803D',
              textAlign: 'center',
              fontSize: 22,
              fontWeight: 800,
              padding: '15px 24px',
              borderRadius: 16,
            }}
          >
            ✓ Digital Bill Sent on WhatsApp!
          </div>
        )}
      </div>
    </div>
  );
};
