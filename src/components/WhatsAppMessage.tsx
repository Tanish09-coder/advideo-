import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

interface WhatsAppMessageProps {
  clinicName?: string;
  title: string;
  lines: string[];
  badgeText?: string;
  timeLabel?: string;
  attachmentTitle?: string;
  attachmentMeta?: string;
  attachmentType?: 'reminder' | 'bill';
  delayFrames?: number;
}

export const WhatsAppMessage: React.FC<WhatsAppMessageProps> = ({
  clinicName = "Dr. Sharma's Clinic",
  title,
  lines,
  badgeText,
  timeLabel = '10:15 AM',
  attachmentTitle,
  attachmentMeta,
  attachmentType = 'reminder',
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const localF = Math.max(0, frame - delayFrames);
  const msgPop = spring({
    frame: localF,
    fps,
    config: {damping: 14, stiffness: 150},
  });
  const msgY = interpolate(msgPop, [0, 1], [36, 0]);

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: COLORS.whatsappChatBg,
        fontFamily: 'Poppins, Plus Jakarta Sans, Segoe UI, sans-serif',
      }}
    >
      {/* WhatsApp Top Header */}
      <div
        style={{
          background: COLORS.whatsappGreen,
          color: '#FFFFFF',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        {/* Clinic Avatar */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: 22,
            color: COLORS.brandBlue,
            border: `2px solid ${COLORS.brandGreen}`,
            flexShrink: 0,
          }}
        >
          S+
        </div>
        <div style={{flex: 1}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
            <span style={{fontWeight: 700, fontSize: 19}}>{clinicName}</span>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: COLORS.whatsappLight,
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 900,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✓
            </span>
          </div>
          <div style={{fontSize: 13, opacity: 0.85}}>Official Sure+ Care</div>
        </div>
      </div>

      {/* Date pill */}
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 16}}>
        <div
          style={{
            background: '#D9EDF7',
            color: '#334155',
            fontSize: 13,
            fontWeight: 600,
            padding: '5px 14px',
            borderRadius: 12,
          }}
        >
          Today
        </div>
      </div>

      {/* Message Bubble */}
      <div
        style={{
          padding: '18px 18px',
          transform: `translateY(${msgY}px) scale(${0.92 + 0.08 * msgPop})`,
          opacity: msgPop,
        }}
      >
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '6px 18px 18px 18px',
            padding: '16px 18px',
            boxShadow: '0 3px 10px rgba(0,0,0,0.08)',
            borderLeft: `5px solid ${COLORS.brandGreen}`,
          }}
        >
          {badgeText && (
            <div
              style={{
                display: 'inline-block',
                background: attachmentType === 'bill' ? COLORS.brandSoftGreen : COLORS.brandSoftBlue,
                color: attachmentType === 'bill' ? COLORS.brandGreen : COLORS.brandBlue,
                fontSize: 13,
                fontWeight: 800,
                padding: '4px 10px',
                borderRadius: 8,
                marginBottom: 8,
                textTransform: 'uppercase',
              }}
            >
              {badgeText}
            </div>
          )}

          <div style={{fontSize: 19, fontWeight: 800, color: COLORS.brandNavy, marginBottom: 8}}>
            {title}
          </div>

          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                fontSize: 16,
                lineHeight: 1.45,
                color: '#334155',
                marginBottom: 5,
                fontWeight: 500,
              }}
            >
              {line}
            </div>
          ))}

          {attachmentTitle && (
            <div
              style={{
                marginTop: 12,
                background: '#F1F5F9',
                borderRadius: 12,
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                border: '1.5px solid #CBD5E1',
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: attachmentType === 'bill' ? COLORS.brandGreen : COLORS.brandBlue,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 15,
                  flexShrink: 0,
                }}
              >
                {attachmentType === 'bill' ? '₹' : '📅'}
              </div>
              <div>
                <div style={{fontSize: 16, fontWeight: 700, color: COLORS.brandNavy}}>
                  {attachmentTitle}
                </div>
                {attachmentMeta && (
                  <div style={{fontSize: 13, color: '#64748B', fontWeight: 600}}>
                    {attachmentMeta}
                  </div>
                )}
              </div>
            </div>
          )}

          <div
            style={{
              textAlign: 'right',
              fontSize: 12,
              color: '#64748B',
              marginTop: 8,
              fontWeight: 600,
            }}
          >
            {timeLabel} ✓✓
          </div>
        </div>
      </div>
    </div>
  );
};
