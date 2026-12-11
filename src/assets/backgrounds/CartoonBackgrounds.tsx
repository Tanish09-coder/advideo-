import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../constants/theme';

const INK = COLORS.ink;

export const ClinicExteriorBg: React.FC = () => {
  const frame = useCurrentFrame();
  const cloudX1 = (frame * 0.6) % 1200 - 150;
  const cloudX2 = ((frame * 0.4) + 550) % 1200 - 150;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="65%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#F0F9FF" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#skyGrad)" />

      {/* Warm Sun */}
      <circle cx="880" cy="260" r="82" fill="#FDE047" opacity="0.85" />
      <circle cx="880" cy="260" r="106" fill="#FEF08A" opacity="0.35" />

      {/* Drifting Clouds */}
      <g transform={`translate(${cloudX1}, 180)`} opacity="0.9">
        <ellipse cx="90" cy="50" rx="75" ry="34" fill="#FFFFFF" />
        <circle cx="65" cy="36" r="34" fill="#FFFFFF" />
        <circle cx="115" cy="32" r="38" fill="#FFFFFF" />
      </g>
      <g transform={`translate(${cloudX2}, 320)`} opacity="0.8">
        <ellipse cx="75" cy="40" rx="64" ry="28" fill="#FFFFFF" />
        <circle cx="55" cy="28" r="28" fill="#FFFFFF" />
        <circle cx="95" cy="24" r="32" fill="#FFFFFF" />
      </g>

      {/* Distant trees / skyline */}
      <circle cx="110" cy="1180" r="130" fill="#86EFAC" />
      <circle cx="220" cy="1220" r="110" fill="#4ADE80" />
      <circle cx="950" cy="1190" r="140" fill="#86EFAC" />
      <circle cx="860" cy="1230" r="105" fill="#4ADE80" />

      {/* Clinic Building */}
      <rect x="140" y="540" width="800" height="820" rx="24" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      {/* Roof parapet */}
      <rect x="115" y="505" width="850" height="58" rx="14" fill="#0072BC" stroke={INK} strokeWidth="5" />

      {/* Clinic Signboard */}
      <rect x="290" y="405" width="500" height="120" rx="22" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <rect x="322" y="432" width="66" height="66" rx="14" fill="#E0F2FE" stroke={INK} strokeWidth="3.5" />
      <rect x="348" y="444" width="14" height="42" rx="4" fill={COLORS.brandGreen} />
      <rect x="334" y="458" width="42" height="14" rx="4" fill={COLORS.brandGreen} />
      <text
        x="412"
        y="482"
        fill={COLORS.brandNavy}
        fontFamily="Poppins, Plus Jakarta Sans, sans-serif"
        fontWeight="800"
        fontSize="52"
      >
        CITY CLINIC
      </text>

      {/* Upper windows */}
      {[220, 465, 710].map((wx, idx) => (
        <g key={idx}>
          <rect x={wx} y="625" width="150" height="150" rx="16" fill="#BAE6FD" stroke={INK} strokeWidth="4" />
          <line x1={wx + 75} y1="625" x2={wx + 75} y2="775" stroke={INK} strokeWidth="3.5" />
          <line x1={wx} y1="700" x2={wx + 150} y2="700" stroke={INK} strokeWidth="3.5" />
          <path d={`M${wx + 18} 650 L${wx + 45} 625`} stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        </g>
      ))}

      {/* Awning over entrance */}
      <path d="M240 875 L840 875 L875 945 L205 945 Z" fill="#00AEEF" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      {[280, 390, 500, 610, 720].map((sx, i) => (
        <rect key={i} x={sx} y="877" width="48" height="66" fill="#FFFFFF" opacity="0.32" />
      ))}

      {/* Glass Double Doors */}
      <rect x="415" y="965" width="250" height="395" rx="12" fill="#E0F2FE" stroke={INK} strokeWidth="4.5" />
      <line x1="540" y1="965" x2="540" y2="1360" stroke={INK} strokeWidth="4" />
      <rect x="506" y="1140" width="12" height="58" rx="6" fill={COLORS.brandNavy} />
      <rect x="562" y="1140" width="12" height="58" rx="6" fill={COLORS.brandNavy} />

      {/* Side Planters */}
      {[120, 890].map((px, i) => (
        <g key={i}>
          <path d={`M${px} 1270 L${px + 70} 1270 L${px + 60} 1360 L${px + 10} 1360 Z`} fill="#D97706" stroke={INK} strokeWidth="4" />
          <circle cx={px + 35} cy="1235" r="38" fill="#22C55E" stroke={INK} strokeWidth="4" />
          <circle cx={px + 15} cy="1250" r="26" fill="#4ADE80" stroke={INK} strokeWidth="3.5" />
          <circle cx={px + 55} cy="1250" r="26" fill="#16A34A" stroke={INK} strokeWidth="3.5" />
        </g>
      ))}

      {/* Sidewalk / Ground */}
      <rect x="0" y="1360" width="1080" height="560" fill="#E2E8F0" />
      <line x1="0" y1="1360" x2="1080" y2="1360" stroke={INK} strokeWidth="5" />
      <rect x="0" y="1420" width="1080" height="500" fill="#CBD5E1" />
    </svg>
  );
};

export const HomeLivingBg: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {/* Warm Indian home wall */}
    <rect width="1080" height="1350" fill="#FFF7EB" />
    <rect x="0" y="1290" width="1080" height="40" fill="#EADAC3" />
    {/* Wooden Floor */}
    <rect x="0" y="1330" width="1080" height="590" fill="#DFC39D" />
    <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

    {/* Sunlight Window on Left */}
    <rect x="70" y="340" width="270" height="360" rx="18" fill="#BAE6FD" stroke={INK} strokeWidth="4.5" />
    <line x1="205" y1="340" x2="205" y2="700" stroke={INK} strokeWidth="4" />
    <line x1="70" y1="520" x2="340" y2="520" stroke={INK} strokeWidth="4" />
    {/* Soft Curtains */}
    <path d="M55 325 Q95 510 62 720 L118 720 Q120 510 112 325 Z" fill="#FCA5A5" stroke={INK} strokeWidth="3.5" />
    <path d="M298 325 Q292 510 296 720 L355 720 Q320 510 356 325 Z" fill="#FCA5A5" stroke={INK} strokeWidth="3.5" />
    <line x1="42" y1="325" x2="368" y2="325" stroke={INK} strokeWidth="6" strokeLinecap="round" />

    {/* Potted Plant */}
    <path d="M90 1170 L178 1170 L164 1320 L104 1320 Z" fill="#E07A5F" stroke={INK} strokeWidth="4" />
    <ellipse cx="134" cy="1100" rx="42" ry="70" fill="#34D399" stroke={INK} strokeWidth="3.5" />
    <ellipse cx="96" cy="1130" rx="34" ry="52" transform="rotate(-24 96 1130)" fill="#10B981" stroke={INK} strokeWidth="3.5" />
    <ellipse cx="172" cy="1130" rx="34" ry="52" transform="rotate(24 172 1130)" fill="#10B981" stroke={INK} strokeWidth="3.5" />

    {/* Cozy Sofa */}
    <rect x="610" y="1060" width="430" height="230" rx="34" fill="#60A5FA" stroke={INK} strokeWidth="4.5" />
    <rect x="640" y="1145" width="370" height="100" rx="22" fill="#93C5FD" stroke={INK} strokeWidth="4" />
    <rect x="600" y="1125" width="54" height="150" rx="20" fill="#3B82F6" stroke={INK} strokeWidth="4" />
    <rect x="996" y="1125" width="54" height="150" rx="20" fill="#3B82F6" stroke={INK} strokeWidth="4" />

    {/* Floor Rug */}
    <ellipse cx="540" cy="1470" rx="390" ry="62" fill="#FDE68A" stroke={INK} strokeWidth="3.5" opacity="0.85" />
  </svg>
);

export const BedroomDresserBg: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1330" fill="#FEF3C7" opacity="0.5" />
    <rect width="1080" height="1330" fill="#FFF8EE" />
    <rect x="0" y="1330" width="1080" height="590" fill="#E6CCB2" />
    <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

    {/* Framed Wall Art */}
    <rect x="130" y="420" width="210" height="260" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
    <rect x="152" y="442" width="166" height="216" rx="6" fill="#DBEAFE" />
    <circle cx="235" cy="520" r="42" fill="#FBBF24" opacity="0.7" />
    <path d="M152 610 Q220 550 318 620 L318 658 L152 658 Z" fill="#34D399" />

    {/* Wooden Dresser / Table with open drawer */}
    <rect x="620" y="960" width="380" height="370" rx="16" fill="#C68B59" stroke={INK} strokeWidth="4.5" />
    <rect x="602" y="945" width="416" height="30" rx="10" fill="#A66E3E" stroke={INK} strokeWidth="4" />
    {/* Top drawer pulled out */}
    <rect x="645" y="1005" width="320" height="84" rx="10" fill="#DDA15E" stroke={INK} strokeWidth="4" />
    <rect x="630" y="1025" width="310" height="75" rx="8" fill="#E9C496" stroke={INK} strokeWidth="4" />
    <circle cx="785" cy="1062" r="9" fill="#475569" stroke={INK} strokeWidth="2.5" />
    {/* Bottom drawer */}
    <rect x="645" y="1140" width="320" height="105" rx="10" fill="#B07442" stroke={INK} strokeWidth="3.5" />
    <circle cx="805" cy="1192" r="9" fill="#475569" stroke={INK} strokeWidth="2.5" />

    {/* Table Lamp */}
    <rect x="865" y="885" width="46" height="60" rx="8" fill="#475569" stroke={INK} strokeWidth="3.5" />
    <path d="M825 890 L950 890 L928 800 L847 800 Z" fill="#FDE68A" stroke={INK} strokeWidth="4" />
  </svg>
);

export const DoctorRoomBg: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1340" fill="#E9F7FB" />
    <rect x="0" y="1280" width="1080" height="60" fill="#CCEBF5" />
    <rect x="0" y="1340" width="1080" height="580" fill="#D4E4ED" />
    <line x1="0" y1="1340" x2="1080" y2="1340" stroke={INK} strokeWidth="4" />

    {/* Wall Medical Chart Poster */}
    <rect x="115" y="420" width="230" height="300" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
    <rect x="145" y="452" width="170" height="34" rx="8" fill={COLORS.brandCyan} />
    <circle cx="230" cy="560" r="46" fill="#E0F2FE" stroke={COLORS.brandBlue} strokeWidth="3.5" />
    <rect x="223" y="534" width="14" height="52" rx="4" fill={COLORS.brandGreen} />
    <rect x="204" y="553" width="52" height="14" rx="4" fill={COLORS.brandGreen} />
    <line x1="150" y1="640" x2="310" y2="640" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
    <line x1="150" y1="670" x2="270" y2="670" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />

    {/* Wall Clock */}
    <circle cx="885" cy="490" r="68" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
    <line x1="885" y1="490" x2="885" y2="446" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <line x1="885" y1="490" x2="922" y2="498" stroke={COLORS.brandBlue} strokeWidth="4.5" strokeLinecap="round" />

    {/* Consultation Desk */}
    <rect x="160" y="1080" width="760" height="260" rx="18" fill="#B88352" stroke={INK} strokeWidth="4.5" />
    <rect x="135" y="1062" width="810" height="32" rx="12" fill="#9A6638" stroke={INK} strokeWidth="4" />
    {/* Laptop on desk */}
    <path d="M470 985 L590 985 L608 1062 L452 1062 Z" fill="#64748B" stroke={INK} strokeWidth="3.5" />
    <rect x="478" y="993" width="104" height="60" rx="4" fill="#BAE6FD" />
  </svg>
);

export const StudyDeskBg: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1330" fill="#F2F6FA" />
    <rect x="0" y="1330" width="1080" height="590" fill="#DFC8A6" />
    <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

    {/* Floating Bookshelf */}
    <rect x="100" y="470" width="320" height="24" rx="8" fill="#A66E3E" stroke={INK} strokeWidth="3.5" />
    <rect x="130" y="375" width="36" height="95" rx="5" fill="#F87171" stroke={INK} strokeWidth="3" />
    <rect x="170" y="388" width="34" height="82" rx="5" fill="#60A5FA" stroke={INK} strokeWidth="3" />
    <rect x="208" y="365" width="40" height="105" rx="5" fill="#34D399" stroke={INK} strokeWidth="3" />
    <rect x="252" y="395" width="32" height="75" rx="5" fill="#FBBF24" stroke={INK} strokeWidth="3" />

    {/* Side Table */}
    <rect x="680" y="1030" width="310" height="26" rx="10" fill="#A66E3E" stroke={INK} strokeWidth="4" />
    <rect x="710" y="1056" width="26" height="274" fill="#8B5A2B" stroke={INK} strokeWidth="3.5" />
    <rect x="934" y="1056" width="26" height="274" fill="#8B5A2B" stroke={INK} strokeWidth="3.5" />
  </svg>
);

export const SurePlusGradientBg: React.FC<{soft?: boolean}> = ({soft = true}) => {
  const frame = useCurrentFrame();
  const float1 = Math.sin(frame * 0.04) * 14;
  const float2 = Math.cos(frame * 0.035) * 16;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="spBgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={soft ? '#FFFFFF' : '#F0FAFF'} />
          <stop offset="55%" stopColor="#E6F5FD" />
          <stop offset="100%" stopColor="#E9F9EE" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#spBgGrad)" />
      <circle cx="170" cy={340 + float1} r="190" fill={COLORS.brandCyan} opacity="0.08" />
      <circle cx="920" cy={1450 + float2} r="240" fill={COLORS.brandGreen} opacity="0.09" />
      <circle cx="880" cy={420 - float1} r="110" fill={COLORS.brandBlue} opacity="0.06" />

      {/* Subtle floating medical pluses */}
      <g transform={`translate(140, ${520 + float2})`} opacity="0.16">
        <rect x="18" y="0" width="12" height="48" rx="4" fill={COLORS.brandCyan} />
        <rect x="0" y="18" width="48" height="12" rx="4" fill={COLORS.brandCyan} />
      </g>
      <g transform={`translate(880, ${780 + float1})`} opacity="0.16">
        <rect x="14" y="0" width="10" height="38" rx="4" fill={COLORS.brandGreen} />
        <rect x="0" y="14" width="38" height="10" rx="4" fill={COLORS.brandGreen} />
      </g>
    </svg>
  );
};
