import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

export const DigitalPrescriptionScreen: React.FC<{delayFrames?: number}> = ({delayFrames = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cardPop = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: {damping: 14, stiffness: 140},
  });

  return (
    <div
      style={{
        flex: 1,
        background: '#F4FAFE',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
      }}
    >
      {/* Top App Bar */}
      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.brandCyan}, ${COLORS.brandBlue})`,
          borderRadius: 18,
          padding: '16px 18px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{fontSize: 13, fontWeight: 700, opacity: 0.9}}>SURE+ DIGITAL CARE</div>
          <div style={{fontSize: 22, fontWeight: 800}}>Digital Prescription</div>
        </div>
        <div
          style={{
            background: '#FFFFFF',
            color: COLORS.brandBlue,
            fontWeight: 900,
            fontSize: 20,
            width: 44,
            height: 44,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          Rx
        </div>
      </div>

      {/* Patient Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 18,
          padding: '16px 18px',
          border: '1.5px solid #DCEEFB',
          transform: `scale(${0.92 + 0.08 * cardPop})`,
          opacity: cardPop,
          boxShadow: '0 6px 18px rgba(0, 114, 188, 0.08)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12}}>
          <div>
            <div style={{fontSize: 13, color: '#64748B', fontWeight: 600}}>PATIENT</div>
            <div style={{fontSize: 18, fontWeight: 800, color: COLORS.brandNavy}}>Priya S.</div>
          </div>
          <div style={{textAlign: 'right'}}>
            <div style={{fontSize: 13, color: '#64748B', fontWeight: 600}}>CLINIC</div>
            <div style={{fontSize: 16, fontWeight: 700, color: COLORS.brandBlue}}>Dr. Sharma</div>
          </div>
        </div>

        <div style={{height: 1.5, background: '#E2E8F0', marginBottom: 14}} />

        {/* Generic illustrative medication rows */}
        {[
          {name: 'Medicine A (500 mg)', dose: '1 Morning • 1 Night • 5 Days'},
          {name: 'Daily Supplement', dose: '1 After Lunch • 10 Days'},
          {name: 'Follow-up Note', dose: 'Rest & stay hydrated'},
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              background: '#F8FAFC',
              borderRadius: 12,
              padding: '11px 14px',
              marginBottom: 10,
              borderLeft: `4px solid ${idx === 2 ? COLORS.brandGreen : COLORS.brandCyan}`,
            }}
          >
            <div style={{fontSize: 16, fontWeight: 700, color: COLORS.brandNavy}}>{item.name}</div>
            <div style={{fontSize: 13.5, color: '#475569', fontWeight: 500, marginTop: 2}}>{item.dose}</div>
          </div>
        ))}
      </div>

      {/* Verified Pill */}
      <div
        style={{
          marginTop: 'auto',
          background: COLORS.brandSoftGreen,
          border: `1.5px solid ${COLORS.brandGreen}`,
          borderRadius: 14,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          color: '#15803D',
          fontWeight: 800,
          fontSize: 16,
        }}
      >
        <span>✓</span>
        <span>Always Ready on Your Phone</span>
      </div>
    </div>
  );
};

export const MedicalReportScreen: React.FC<{delayFrames?: number}> = ({delayFrames = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cardPop = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: {damping: 14, stiffness: 140},
  });

  return (
    <div
      style={{
        flex: 1,
        background: '#F4FAFE',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
      }}
    >
      {/* Top App Bar */}
      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.brandBlue}, ${COLORS.brandNavy})`,
          borderRadius: 18,
          padding: '16px 18px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{fontSize: 13, fontWeight: 700, opacity: 0.85}}>SURE+ HEALTH RECORDS</div>
          <div style={{fontSize: 22, fontWeight: 800}}>Previous Report</div>
        </div>
        <div
          style={{
            background: 'rgba(255,255,255,0.2)',
            borderRadius: 12,
            width: 44,
            height: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
          }}
        >
          📄
        </div>
      </div>

      {/* Report Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 18,
          padding: '16px 18px',
          border: '1.5px solid #DCEEFB',
          transform: `scale(${0.92 + 0.08 * cardPop})`,
          opacity: cardPop,
          boxShadow: '0 6px 18px rgba(0, 114, 188, 0.08)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14}}>
          <div>
            <div style={{fontSize: 13, color: '#64748B', fontWeight: 600}}>PATIENT RECORD</div>
            <div style={{fontSize: 18, fontWeight: 800, color: COLORS.brandNavy}}>Jiya M. • Previous Visit</div>
          </div>
          <span
            style={{
              background: COLORS.brandSoftBlue,
              color: COLORS.brandBlue,
              fontSize: 12.5,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: 8,
            }}
          >
            SAVED
          </span>
        </div>

        {/* Illustrative Lab Summary bars */}
        {[
          {title: 'Lab Test Panel A', status: 'Recorded', width: '78%'},
          {title: 'Diagnostic Summary', status: 'Verified', width: '64%'},
          {title: 'Doctor Notes', status: 'Attached', width: '88%'},
        ].map((row, idx) => (
          <div key={idx} style={{marginBottom: 14}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, color: COLORS.brandNavy, marginBottom: 6}}>
              <span>{row.title}</span>
              <span style={{color: COLORS.brandGreen}}>{row.status}</span>
            </div>
            <div style={{height: 10, borderRadius: 6, background: '#E2E8F0', overflow: 'hidden'}}>
              <div
                style={{
                  width: row.width,
                  height: '100%',
                  borderRadius: 6,
                  background: `linear-gradient(90deg, ${COLORS.brandCyan}, ${COLORS.brandGreen})`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Instant access pill */}
      <div
        style={{
          marginTop: 'auto',
          background: COLORS.brandSoftBlue,
          border: `1.5px solid ${COLORS.brandCyan}`,
          borderRadius: 14,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          color: COLORS.brandBlue,
          fontWeight: 800,
          fontSize: 16,
        }}
      >
        <span>📱</span>
        <span>Instant Access Anytime</span>
      </div>
    </div>
  );
};
