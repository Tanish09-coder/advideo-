import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../constants/theme';

const INK = COLORS.ink;

/**
 * Clinic Reception & Waiting Area (Scene 1 & Scene 5).
 */
export const ClinicReceptionLobbyBg: React.FC<{doorOpen?: number}> = ({doorOpen = 0}) => {
  const doorSlide = doorOpen * 95;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      {/* Warm bright clinic lobby wall */}
      <rect width="1080" height="1330" fill="#F2F9FC" />
      <rect x="0" y="1280" width="1080" height="50" fill="#D5E9F3" />
      <rect x="0" y="1330" width="1080" height="590" fill="#E2ECF2" />
      <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

      {/* Clinic Logo Sign on Lobby Wall */}
      <rect x="315" y="290" width="450" height="110" rx="22" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
      <rect x="348" y="316" width="58" height="58" rx="12" fill="#E0F2FE" stroke={INK} strokeWidth="3.2" />
      <rect x="371" y="326" width="12" height="38" rx="3" fill={COLORS.brandGreen} />
      <rect x="358" y="339" width="38" height="12" rx="3" fill={COLORS.brandGreen} />
      <text x="430" y="362" fill={COLORS.brandNavy} fontFamily="Poppins, sans-serif" fontWeight="800" fontSize="42">
        CITY CLINIC
      </text>

      {/* Sliding Glass Entrance Door on Left */}
      <rect x="65" y="640" width="230" height="690" rx="10" fill="#BAE6FD" stroke={INK} strokeWidth="4.5" />
      <g transform={`translate(${-doorSlide}, 0)`}>
        <rect x="65" y="640" width="115" height="690" fill="rgba(224, 242, 254, 0.85)" stroke={INK} strokeWidth="4" />
      </g>
      <g transform={`translate(${doorSlide}, 0)`}>
        <rect x="180" y="640" width="115" height="690" fill="rgba(224, 242, 254, 0.85)" stroke={INK} strokeWidth="4" />
      </g>

      {/* Waiting Area Bench (Center) */}
      <rect x="330" y="1140" width="360" height="30" rx="10" fill="#38BDF8" stroke={INK} strokeWidth="4" />
      <rect x="330" y="1060" width="360" height="75" rx="14" fill="#7DD3FC" stroke={INK} strokeWidth="4" />
      <rect x="355" y="1170" width="22" height="160" fill="#475569" stroke={INK} strokeWidth="3.5" />
      <rect x="643" y="1170" width="22" height="160" fill="#475569" stroke={INK} strokeWidth="3.5" />

      {/* Reception Desk on Right */}
      <rect x="735" y="1030" width="315" height="300" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
      <rect x="720" y="1010" width="345" height="34" rx="10" fill="#0072BC" stroke={INK} strokeWidth="4" />
      <text x="805" y="1155" fill={COLORS.brandNavy} fontFamily="Poppins, sans-serif" fontWeight="800" fontSize="28">
        RECEPTION
      </text>
      {/* Reception Monitor */}
      <rect x="765" y="925" width="120" height="82" rx="10" fill="#1E293B" stroke={INK} strokeWidth="3.5" />
      <rect x="774" y="934" width="102" height="62" rx="5" fill="#E0F2FE" />
      <rect x="815" y="1006" width="20" height="10" fill="#475569" />
    </svg>
  );
};

/**
 * Doctor's Consultation Room with Animated Wall Clock, Consultation Chair & Reception Doorway.
 */
export const DoctorConsultationCabinBg: React.FC<{
  clockHourDeg?: number;
  clockMinDeg?: number;
  chairOccupied?: boolean;
  monitorMode?: 'schedule' | 'missed' | 'sureplus';
}> = ({
  clockHourDeg = 300,
  clockMinDeg = 0,
  chairOccupied = false,
  monitorMode = 'schedule',
}) => {
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <rect width="1080" height="1330" fill="#EDF7FB" />
      <rect x="0" y="1275" width="1080" height="55" fill="#D1EAF3" />
      <rect x="0" y="1330" width="1080" height="590" fill="#D6E4EC" />
      <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

      {/* Reception Doorway on Far Right */}
      <rect x="840" y="620" width="205" height="710" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
      <rect x="865" y="670" width="155" height="240" rx="8" fill="#E2E8F0" stroke={INK} strokeWidth="3.5" />
      <circle cx="872" cy="1000" r="10" fill="#475569" />

      {/* Animated Wall Clock */}
      <g transform="translate(530, 390)">
        <circle cx="0" cy="0" r="82" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        <circle cx="0" cy="0" r="68" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
        {[0, 90, 180, 270].map((a) => (
          <line
            key={a}
            x1={Math.sin((a * Math.PI) / 180) * 56}
            y1={-Math.cos((a * Math.PI) / 180) * 56}
            x2={Math.sin((a * Math.PI) / 180) * 66}
            y2={-Math.cos((a * Math.PI) / 180) * 66}
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
        {/* Hour Hand */}
        <line
          x1="0"
          y1="0"
          x2={Math.sin((clockHourDeg * Math.PI) / 180) * 38}
          y2={-Math.cos((clockHourDeg * Math.PI) / 180) * 38}
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Minute Hand */}
        <line
          x1="0"
          y1="0"
          x2={Math.sin((clockMinDeg * Math.PI) / 180) * 54}
          y2={-Math.cos((clockMinDeg * Math.PI) / 180) * 54}
          stroke={monitorMode === 'missed' ? COLORS.alertRed : COLORS.brandBlue}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="6" fill={INK} />
      </g>

      {/* Medical Poster on Left */}
      <rect x="85" y="420" width="210" height="270" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      <rect x="115" y="452" width="150" height="28" rx="8" fill={COLORS.brandCyan} />
      <circle cx="190" cy="548" r="40" fill="#E0F2FE" stroke={COLORS.brandBlue} strokeWidth="3.5" />
      <rect x="183" y="524" width="14" height="48" rx="4" fill={COLORS.brandGreen} />
      <rect x="166" y="541" width="48" height="14" rx="4" fill={COLORS.brandGreen} />

      {/* Doctor's Consultation Desk (Left-Center) */}
      <rect x="95" y="1065" width="480" height="265" rx="18" fill="#B88352" stroke={INK} strokeWidth="4.5" />
      <rect x="75" y="1045" width="520" height="32" rx="12" fill="#9A6638" stroke={INK} strokeWidth="4" />

      {/* Computer Monitor on Desk */}
      <rect x="330" y="920" width="175" height="114" rx="12" fill="#1E293B" stroke={INK} strokeWidth="4" />
      <rect
        x="340"
        y="930"
        width="155"
        height="92"
        rx="6"
        fill={monitorMode === 'sureplus' ? '#E8F6FD' : monitorMode === 'missed' ? '#FEF2F2' : '#FFFFFF'}
      />
      <rect x="405" y="1034" width="24" height="14" fill="#475569" />
      {monitorMode === 'missed' && (
        <rect x="355" y="964" width="125" height="22" rx="4" fill={COLORS.alertRed} opacity="0.85" />
      )}
      {monitorMode === 'sureplus' && (
        <g>
          <rect x="354" y="944" width="126" height="22" rx="5" fill={COLORS.brandBlue} />
          <rect x="354" y="974" width="126" height="16" rx="4" fill={COLORS.brandGreen} />
          <rect x="354" y="996" width="90" height="14" rx="4" fill={COLORS.brandCyan} />
        </g>
      )}

      {/* Patient Consultation Chair across from Desk (Visibly Empty when chairOccupied=false!) */}
      <g transform="translate(615, 1085)">
        {/* Chair backrest */}
        <rect x="115" y="0" width="28" height="145" rx="12" fill={chairOccupied ? '#0284C7' : '#38BDF8'} stroke={INK} strokeWidth="4" />
        {/* Seat cushion */}
        <rect x="0" y="115" width="145" height="30" rx="12" fill="#7DD3FC" stroke={INK} strokeWidth="4" />
        {/* Legs */}
        <rect x="16" y="145" width="18" height="100" fill="#475569" stroke={INK} strokeWidth="3.5" />
        <rect x="112" y="145" width="18" height="100" fill="#475569" stroke={INK} strokeWidth="3.5" />
      </g>
    </svg>
  );
};

export const SurePlusGradientBg: React.FC<{soft?: boolean}> = ({soft = true}) => {
  const frame = useCurrentFrame();
  const float1 = Math.sin(frame * 0.04) * 14;
  const float2 = Math.cos(frame * 0.035) * 16;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="ltSpBgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={soft ? '#FFFFFF' : '#F0FAFF'} />
          <stop offset="55%" stopColor="#E6F5FD" />
          <stop offset="100%" stopColor="#E9F9EE" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#ltSpBgGrad)" />
      <circle cx="170" cy={340 + float1} r="190" fill={COLORS.brandCyan} opacity="0.08" />
      <circle cx="920" cy={1450 + float2} r="240" fill={COLORS.brandGreen} opacity="0.09" />
    </svg>
  );
};
