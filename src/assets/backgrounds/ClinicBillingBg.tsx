import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../constants/theme';

const INK = COLORS.ink;

/**
 * Unified clinic backdrop showing Doctor's Consultation Desk on Left
 * and Reception Counter on Right (either messy paper-piled or clean Sure+-powered).
 */
export const ClinicBillingBg: React.FC<{
  messyDesk?: boolean;
  paperFallProgress?: number; // 0..1 when sheets tumble off reception desk
  clockMinDeg?: number;
  surePlusScreen?: boolean;
}> = ({
  messyDesk = true,
  paperFallProgress = 0,
  clockMinDeg = 0,
  surePlusScreen = false,
}) => {
  const fallY = paperFallProgress * 280;
  const fallRot = paperFallProgress * 42;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <rect width="1080" height="1330" fill="#EFF8FC" />
      <rect x="0" y="1275" width="1080" height="55" fill="#CFEAF5" />
      <rect x="0" y="1330" width="1080" height="590" fill="#DCE8F0" />
      <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

      {/* Clinic Header Sign */}
      <rect x="330" y="250" width="420" height="96" rx="20" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
      <rect x="360" y="274" width="48" height="48" rx="10" fill="#E0F2FE" stroke={INK} strokeWidth="3" />
      <rect x="379" y="282" width="10" height="32" rx="3" fill={COLORS.brandGreen} />
      <rect x="368" y="293" width="32" height="10" rx="3" fill={COLORS.brandGreen} />
      <text x="428" y="313" fill={COLORS.brandNavy} fontFamily="Poppins, sans-serif" fontWeight="800" fontSize="38">
        CITY CLINIC
      </text>

      {/* Subtle Partition between Doctor Desk (Left) & Reception (Right) */}
      <rect x="465" y="540" width="18" height="790" fill="#BAE6FD" stroke={INK} strokeWidth="3.5" />

      {/* Animated Wall Clock */}
      <g transform="translate(230, 420)">
        <circle cx="0" cy="0" r="68" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
        <line x1="0" y1="0" x2="0" y2="-30" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <line
          x1="0"
          y1="0"
          x2={Math.sin((clockMinDeg * Math.PI) / 180) * 44}
          y2={-Math.cos((clockMinDeg * Math.PI) / 180) * 44}
          stroke={messyDesk ? COLORS.alertRed : COLORS.brandBlue}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="5" fill={INK} />
      </g>

      {/* Doctor's Desk & Consultation Chair (Left) */}
      <rect x="40" y="1065" width="280" height="265" rx="14" fill="#B88352" stroke={INK} strokeWidth="4.5" />
      <rect x="25" y="1045" width="310" height="30" rx="10" fill="#9A6638" stroke={INK} strokeWidth="4" />
      {/* Doctor's Computer Monitor */}
      <rect x="110" y="932" width="135" height="92" rx="10" fill="#1E293B" stroke={INK} strokeWidth="3.8" />
      <rect x="118" y="940" width="119" height="74" rx="5" fill={surePlusScreen ? '#E8F6FD' : '#E2E8F0'} />
      {surePlusScreen && (
        <g>
          <rect x="128" y="950" width="98" height="18" rx="4" fill={COLORS.brandBlue} />
          <rect x="128" y="974" width="98" height="14" rx="4" fill={COLORS.brandGreen} />
        </g>
      )}
      <rect x="168" y="1024" width="18" height="21" fill="#475569" />

      {/* Consultation Chair */}
      <g transform="translate(345, 1105)">
        <rect x="75" y="0" width="22" height="125" rx="9" fill="#38BDF8" stroke={INK} strokeWidth="3.8" />
        <rect x="0" y="100" width="95" height="26" rx="10" fill="#7DD3FC" stroke={INK} strokeWidth="3.8" />
        <rect x="12" y="126" width="14" height="98" fill="#475569" stroke={INK} strokeWidth="3" />
        <rect x="70" y="126" width="14" height="98" fill="#475569" stroke={INK} strokeWidth="3" />
      </g>

      {/* Reception Back Counter Top Surface (character stands behind front wall!) */}
      <rect x="530" y="1010" width="520" height="32" rx="10" fill="#0072BC" stroke={INK} strokeWidth="4" />

      {/* Reception Computer Monitor (Clean Sure+ screen when organized!) */}
      <rect x="855" y="905" width="140" height="94" rx="10" fill="#1E293B" stroke={INK} strokeWidth="3.8" />
      <rect x="863" y="913" width="124" height="76" rx="5" fill={surePlusScreen ? '#E8F6FD' : '#FFFFFF'} />
      {surePlusScreen && (
        <g>
          <rect x="873" y="923" width="104" height="18" rx="4" fill={COLORS.brandBlue} />
          <rect x="873" y="948" width="104" height="16" rx="4" fill={COLORS.brandGreen} />
        </g>
      )}
      <rect x="916" y="999" width="18" height="12" fill="#475569" />

      {/* HUGE MESSY PAPER PILE vs CLEAN DESK */}
      {messyDesk ? (
        <g>
          {/* Giant crooked stack of billing registers & loose papers */}
          <rect x="580" y="975" width="150" height="34" rx="4" fill="#FEF3C7" stroke={INK} strokeWidth="3" />
          <rect x="595" y="945" width="145" height="32" rx="4" transform="rotate(-4 595 945)" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <rect x="585" y="914" width="150" height="32" rx="4" transform="rotate(5 585 914)" fill="#DBEAFE" stroke={INK} strokeWidth="3" />
          <rect x="598" y="882" width="140" height="32" rx="4" transform="rotate(-6 598 882)" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <rect x="590" y="852" width="142" height="30" rx="4" transform="rotate(7 590 852)" fill="#FEE2E2" stroke={INK} strokeWidth="3" />

          {/* Falling sheets tumbling off desk onto floor */}
          {paperFallProgress > 0 && (
            <g transform={`translate(0, ${fallY})`}>
              <rect
                x="530"
                y="930"
                width="68"
                height="48"
                rx="4"
                transform={`rotate(${-15 - fallRot} 530 930)`}
                fill="#FFFFFF"
                stroke={INK}
                strokeWidth="3"
              />
              <rect
                x="570"
                y="965"
                width="62"
                height="44"
                rx="4"
                transform={`rotate(${20 + fallRot * 0.8} 570 965)`}
                fill="#FEF3C7"
                stroke={INK}
                strokeWidth="3"
              />
            </g>
          )}
        </g>
      ) : (
        /* Clean Organized Desk with single neat plant */
        <g>
          <path d="M600 962 L646 962 L638 1010 L608 1010 Z" fill="#D97706" stroke={INK} strokeWidth="3.2" />
          <circle cx="623" cy="942" r="24" fill="#22C55E" stroke={INK} strokeWidth="3.2" />
        </g>
      )}
    </svg>
  );
};

/**
 * Front wall of Reception Desk rendered ABOVE the Receptionist so she stands cleanly behind the counter.
 */
export const ReceptionDeskFrontOverlay: React.FC = () => (
  <svg
    width="1080"
    height="1920"
    viewBox="0 0 1080 1920"
    style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
  >
    <rect x="545" y="1035" width="490" height="295" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
    <rect x="530" y="1010" width="520" height="32" rx="10" fill="#0072BC" stroke={INK} strokeWidth="4" />
    <text x="700" y="1175" fill={COLORS.brandNavy} fontFamily="Poppins, sans-serif" fontWeight="800" fontSize="30">
      RECEPTION
    </text>
  </svg>
);

export const SurePlusGradientBg: React.FC<{soft?: boolean}> = ({soft = true}) => {
  const frame = useCurrentFrame();
  const float1 = Math.sin(frame * 0.04) * 14;
  const float2 = Math.cos(frame * 0.035) * 16;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="dbSpBgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={soft ? '#FFFFFF' : '#F0FAFF'} />
          <stop offset="55%" stopColor="#E6F5FD" />
          <stop offset="100%" stopColor="#E9F9EE" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#dbSpBgGrad)" />
      <circle cx="170" cy={340 + float1} r="190" fill={COLORS.brandCyan} opacity="0.08" />
      <circle cx="920" cy={1450 + float2} r="240" fill={COLORS.brandGreen} opacity="0.09" />
    </svg>
  );
};
