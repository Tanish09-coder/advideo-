import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../constants/theme';

const INK = COLORS.ink;

export const ClinicStreetBg: React.FC<{panX?: number; doorOpen?: number}> = ({
  panX = 0,
  doorOpen = 0,
}) => {
  const frame = useCurrentFrame();
  const cloudX1 = ((frame * 0.7) % 1300) - 180;
  const cloudX2 = ((frame * 0.45 + 620) % 1300) - 180;
  const doorSlide = doorOpen * 92;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="mSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="55%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#F0F9FF" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#mSkyGrad)" />

      {/* Warm Sun & Clouds */}
      <circle cx={880 - panX * 0.2} cy="240" r="84" fill="#FDE047" opacity="0.88" />
      <circle cx={880 - panX * 0.2} cy="240" r="112" fill="#FEF08A" opacity="0.35" />

      <g transform={`translate(${cloudX1}, 170)`} opacity="0.92">
        <ellipse cx="90" cy="50" rx="75" ry="34" fill="#FFFFFF" />
        <circle cx="65" cy="36" r="34" fill="#FFFFFF" />
        <circle cx="115" cy="32" r="38" fill="#FFFFFF" />
      </g>
      <g transform={`translate(${cloudX2}, 300)`} opacity="0.85">
        <ellipse cx="75" cy="40" rx="64" ry="28" fill="#FFFFFF" />
        <circle cx="55" cy="28" r="28" fill="#FFFFFF" />
        <circle cx="95" cy="24" r="32" fill="#FFFFFF" />
      </g>

      {/* Parallax Street Layer */}
      <g transform={`translate(${panX}, 0)`}>
        {/* Neighboring street trees */}
        <circle cx="80" cy="1160" r="145" fill="#86EFAC" />
        <circle cx="1040" cy="1170" r="145" fill="#4ADE80" />
        <circle cx="1220" cy="1190" r="125" fill="#86EFAC" />

        {/* Clinic Building */}
        <rect x="130" y="530" width="780" height="830" rx="24" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        <rect x="105" y="495" width="830" height="58" rx="14" fill="#0072BC" stroke={INK} strokeWidth="5" />

        {/* Clinic Signboard */}
        <rect x="270" y="395" width="500" height="118" rx="22" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
        <rect x="302" y="421" width="66" height="66" rx="14" fill="#E0F2FE" stroke={INK} strokeWidth="3.5" />
        <rect x="328" y="433" width="14" height="42" rx="4" fill={COLORS.brandGreen} />
        <rect x="314" y="447" width="42" height="14" rx="4" fill={COLORS.brandGreen} />
        <text x="392" y="472" fill={COLORS.brandNavy} fontFamily="Poppins, Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="50">
          CITY CLINIC
        </text>

        {/* Windows */}
        {[210, 450, 690].map((wx, idx) => (
          <g key={idx}>
            <rect x={wx} y="615" width="145" height="145" rx="16" fill="#BAE6FD" stroke={INK} strokeWidth="4" />
            <line x1={wx + 72.5} y1="615" x2={wx + 72.5} y2="760" stroke={INK} strokeWidth="3.5" />
            <line x1={wx} y1="687.5" x2={wx + 145} y2="687.5" stroke={INK} strokeWidth="3.5" />
          </g>
        ))}

        {/* Awning */}
        <path d="M230 865 L810 865 L845 935 L195 935 Z" fill="#00AEEF" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />

        {/* Entrance Interior Backdrop (visible when doors slide open!) */}
        <rect x="395" y="960" width="250" height="400" rx="10" fill="#1E3A5F" stroke={INK} strokeWidth="4.5" />
        <rect x="410" y="975" width="220" height="385" fill="#E0F2FE" opacity="0.25" />

        {/* Sliding Glass Double Doors */}
        <g transform={`translate(${-doorSlide}, 0)`}>
          <rect x="395" y="960" width="125" height="400" fill="rgba(186, 230, 253, 0.85)" stroke={INK} strokeWidth="4" />
          <rect x="492" y="1140" width="10" height="54" rx="5" fill={COLORS.brandNavy} />
        </g>
        <g transform={`translate(${doorSlide}, 0)`}>
          <rect x="520" y="960" width="125" height="400" fill="rgba(186, 230, 253, 0.85)" stroke={INK} strokeWidth="4" />
          <rect x="538" y="1140" width="10" height="54" rx="5" fill={COLORS.brandNavy} />
        </g>

        {/* Planters */}
        {[35, 920].map((px, i) => (
          <g key={i}>
            <path d={`M${px} 1270 L${px + 70} 1270 L${px + 60} 1360 L${px + 10} 1360 Z`} fill="#D97706" stroke={INK} strokeWidth="4" />
            <circle cx={px + 35} cy="1235" r="38" fill="#22C55E" stroke={INK} strokeWidth="4" />
          </g>
        ))}

        {/* Sidewalk */}
        <rect x="-400" y="1360" width="2200" height="560" fill="#E2E8F0" />
        <line x1="-400" y1="1360" x2="1800" y2="1360" stroke={INK} strokeWidth="5" />
        <rect x="-400" y="1435" width="2200" height="485" fill="#CBD5E1" />
      </g>
    </svg>
  );
};

export const HomeLivingInteractiveBg: React.FC<{showPhoneOnTable?: boolean; phoneRing?: boolean}> = ({
  showPhoneOnTable = true,
  phoneRing = false,
}) => {
  const frame = useCurrentFrame();
  const ringVib = phoneRing ? Math.sin(frame * 1.8) * 4 : 0;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <rect width="1080" height="1330" fill="#FFF7EB" />
      <rect x="0" y="1290" width="1080" height="40" fill="#EADAC3" />
      <rect x="0" y="1330" width="1080" height="590" fill="#DFC39D" />
      <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

      {/* Window */}
      <rect x="65" y="320" width="250" height="340" rx="18" fill="#BAE6FD" stroke={INK} strokeWidth="4.5" />
      <line x1="190" y1="320" x2="190" y2="660" stroke={INK} strokeWidth="4" />
      <line x1="65" y1="490" x2="315" y2="490" stroke={INK} strokeWidth="4" />
      <path d="M50 305 Q88 490 56 680 L110 680 Q114 490 106 305 Z" fill="#FCA5A5" stroke={INK} strokeWidth="3.5" />
      <path d="M275 305 Q270 490 274 680 L330 680 Q296 490 330 305 Z" fill="#FCA5A5" stroke={INK} strokeWidth="3.5" />

      {/* Sofa */}
      <rect x="90" y="1060" width="440" height="230" rx="34" fill="#60A5FA" stroke={INK} strokeWidth="4.5" />
      <rect x="120" y="1145" width="380" height="100" rx="22" fill="#93C5FD" stroke={INK} strokeWidth="4" />

      {/* Side Table on Right with Ringing Smartphone */}
      <rect x="740" y="1070" width="240" height="26" rx="10" fill="#A66E3E" stroke={INK} strokeWidth="4" />
      <rect x="765" y="1096" width="24" height="234" fill="#8B5A2B" stroke={INK} strokeWidth="3.5" />
      <rect x="930" y="1096" width="24" height="234" fill="#8B5A2B" stroke={INK} strokeWidth="3.5" />

      {showPhoneOnTable && (
        <g transform={`translate(${835 + ringVib}, 1035) rotate(${ringVib * 1.5})`}>
          <rect x="0" y="0" width="54" height="34" rx="7" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <rect x="5" y="4" width="44" height="26" rx="4" fill={phoneRing ? '#38BDF8' : '#E2E8F0'} />
          {phoneRing && (
            <>
              <path d="M-12 6 Q-18 17 -12 28" stroke={COLORS.brandCyan} strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M66 6 Q72 17 66 28" stroke={COLORS.brandCyan} strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          )}
        </g>
      )}
    </svg>
  );
};

export const BedroomDresserInteractiveBg: React.FC<{drawerOpen?: number; bagShake?: number}> = ({
  drawerOpen = 0,
  bagShake = 0,
}) => {
  const slidePx = drawerOpen * 65;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <rect width="1080" height="1330" fill="#FFF8EE" />
      <rect x="0" y="1330" width="1080" height="590" fill="#E6CCB2" />
      <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

      {/* Framed Wall Art */}
      <rect x="110" y="420" width="210" height="260" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      <rect x="132" y="442" width="166" height="216" rx="6" fill="#DBEAFE" />
      <circle cx="215" cy="520" r="40" fill="#FBBF24" opacity="0.7" />

      {/* Dresser on Right with Animated Sliding Drawer */}
      <rect x="600" y="960" width="400" height="370" rx="16" fill="#C68B59" stroke={INK} strokeWidth="4.5" />
      <rect x="582" y="945" width="436" height="30" rx="10" fill="#A66E3E" stroke={INK} strokeWidth="4" />
      {/* Drawer */}
      <rect x="630" y="1005" width="335" height="84" rx="10" fill="#8D5B32" stroke={INK} strokeWidth="3.5" />
      <g transform={`translate(${-slidePx}, ${slidePx * 0.25})`}>
        <rect x="630" y="1005" width="335" height="84" rx="10" fill="#E9C496" stroke={INK} strokeWidth="4" />
        <circle cx="795" cy="1047" r="9" fill="#475569" stroke={INK} strokeWidth="2.5" />
      </g>
      <rect x="630" y="1140" width="335" height="105" rx="10" fill="#B07442" stroke={INK} strokeWidth="3.5" />
      <circle cx="795" cy="1192" r="9" fill="#475569" stroke={INK} strokeWidth="2.5" />

      {/* Open Handbag on Dresser Top */}
      <g transform={`translate(635, 815) rotate(${bagShake} 85 110)`}>
        <path d="M52 55 C52 15, 118 15, 118 55" stroke={INK} strokeWidth="8" fill="none" />
        <rect x="15" y="55" width="140" height="82" rx="22" fill="#C2410C" stroke={INK} strokeWidth="4.5" />
        {/* Open bag mouth */}
        <ellipse cx="85" cy="58" rx="54" ry="14" fill="#7C2D12" stroke={INK} strokeWidth="3.5" />
        {/* Scraps sticking out */}
        <rect x="52" y="34" width="26" height="28" rx="3" transform="rotate(-18 52 34)" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
        <rect x="86" y="30" width="26" height="30" rx="3" transform="rotate(14 86 30)" fill="#FEF3C7" stroke={INK} strokeWidth="2.5" />
      </g>

      {/* Phone waiting cleanly on right side of dresser */}
      <rect x="865" y="914" width="60" height="32" rx="7" fill="#1E293B" stroke={INK} strokeWidth="3" />
      <rect x="871" y="918" width="48" height="24" rx="4" fill="#BAE6FD" />
    </svg>
  );
};

export const DoctorConsultationBg: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1340" fill="#E9F7FB" />
    <rect x="0" y="1280" width="1080" height="60" fill="#CCEBF5" />
    <rect x="0" y="1340" width="1080" height="580" fill="#D4E4ED" />
    <line x1="0" y1="1340" x2="1080" y2="1340" stroke={INK} strokeWidth="4" />

    {/* Clinic Room Doorway on Right */}
    <rect x="830" y="640" width="210" height="700" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="4.5" />
    <rect x="855" y="690" width="160" height="240" rx="8" fill="#BAE6FD" stroke={INK} strokeWidth="3.5" />
    <circle cx="860" cy="1020" r="10" fill="#475569" />

    {/* Medical Poster */}
    <rect x="95" y="420" width="220" height="290" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
    <rect x="125" y="452" width="160" height="30" rx="8" fill={COLORS.brandCyan} />
    <circle cx="205" cy="555" r="44" fill="#E0F2FE" stroke={COLORS.brandBlue} strokeWidth="3.5" />
    <rect x="198" y="530" width="14" height="50" rx="4" fill={COLORS.brandGreen} />
    <rect x="180" y="548" width="50" height="14" rx="4" fill={COLORS.brandGreen} />

    {/* Consultation Desk */}
    <rect x="140" y="1080" width="660" height="260" rx="18" fill="#B88352" stroke={INK} strokeWidth="4.5" />
    <rect x="115" y="1062" width="710" height="32" rx="12" fill="#9A6638" stroke={INK} strokeWidth="4" />
    {/* Laptop */}
    <path d="M380 990 L495 990 L512 1062 L363 1062 Z" fill="#64748B" stroke={INK} strokeWidth="3.5" />
    <rect x="388" y="998" width="99" height="56" rx="4" fill="#BAE6FD" />
  </svg>
);

export const StudyDeskInteractiveBg: React.FC<{phoneLit?: boolean}> = ({phoneLit = false}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1330" fill="#F2F6FA" />
    <rect x="0" y="1330" width="1080" height="590" fill="#DFC8A6" />
    <line x1="0" y1="1330" x2="1080" y2="1330" stroke={INK} strokeWidth="4" />

    {/* Bookshelf */}
    <rect x="100" y="460" width="320" height="24" rx="8" fill="#A66E3E" stroke={INK} strokeWidth="3.5" />
    <rect x="130" y="365" width="36" height="95" rx="5" fill="#F87171" stroke={INK} strokeWidth="3" />
    <rect x="170" y="378" width="34" height="82" rx="5" fill="#60A5FA" stroke={INK} strokeWidth="3" />
    <rect x="208" y="355" width="40" height="105" rx="5" fill="#34D399" stroke={INK} strokeWidth="3" />

    {/* Study Desk on Right */}
    <rect x="650" y="1030" width="350" height="26" rx="10" fill="#A66E3E" stroke={INK} strokeWidth="4" />
    <rect x="680" y="1056" width="26" height="274" fill="#8B5A2B" stroke={INK} strokeWidth="3.5" />
    <rect x="944" y="1056" width="26" height="274" fill="#8B5A2B" stroke={INK} strokeWidth="3.5" />

    {/* Scattered old paper slips + Smartphone */}
    <rect x="685" y="1000" width="68" height="28" rx="4" transform="rotate(-10 685 1000)" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
    <rect x="740" y="998" width="70" height="30" rx="4" transform="rotate(8 740 998)" fill="#FEF3C7" stroke={INK} strokeWidth="2.5" />
    <rect x="860" y="998" width="64" height="32" rx="7" fill="#1E293B" stroke={INK} strokeWidth="3" />
    <rect x="866" y="1002" width="52" height="24" rx="4" fill={phoneLit ? COLORS.whatsappLight : '#CBD5E1'} />
  </svg>
);

export const SurePlusGradientBg: React.FC<{soft?: boolean}> = ({soft = true}) => {
  const frame = useCurrentFrame();
  const float1 = Math.sin(frame * 0.04) * 14;
  const float2 = Math.cos(frame * 0.035) * 16;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="mSpBgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={soft ? '#FFFFFF' : '#F0FAFF'} />
          <stop offset="55%" stopColor="#E6F5FD" />
          <stop offset="100%" stopColor="#E9F9EE" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#mSpBgGrad)" />
      <circle cx="170" cy={340 + float1} r="190" fill={COLORS.brandCyan} opacity="0.08" />
      <circle cx="920" cy={1450 + float2} r="240" fill={COLORS.brandGreen} opacity="0.09" />
      <circle cx="880" cy={420 - float1} r="110" fill={COLORS.brandBlue} opacity="0.06" />
    </svg>
  );
};
