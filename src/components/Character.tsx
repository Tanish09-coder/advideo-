import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CHARACTER_DESIGNS, CharacterId} from '../assets/characters/characterDefs';
import {COLORS} from '../constants/theme';

export type Expression =
  | 'neutral'
  | 'happy'
  | 'worried'
  | 'shocked'
  | 'relieved'
  | 'thinking';

export type Pose =
  | 'idle'
  | 'busy'
  | 'handOnHead'
  | 'searching'
  | 'holdingPhone'
  | 'pointing'
  | 'thumbsUp'
  | 'palmsUp';

export type PropType = 'none' | 'phone' | 'paper' | 'bag' | 'wallet' | 'clipboard';

interface CharacterProps {
  characterId: CharacterId;
  expression?: Expression;
  pose?: Pose;
  prop?: PropType;
  isTalking?: boolean;
  scale?: number;
  flipX?: boolean;
  lookDir?: -1 | 0 | 1;
  upperBodyOnly?: boolean;
  phaseOffset?: number;
  style?: React.CSSProperties;
}

const INK = COLORS.ink;

export const Character: React.FC<CharacterProps> = ({
  characterId,
  expression = 'neutral',
  pose = 'idle',
  prop = 'none',
  isTalking = false,
  scale = 1,
  flipX = false,
  lookDir = 0,
  upperBodyOnly = false,
  phaseOffset = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const d = CHARACTER_DESIGNS[characterId];
  const f = frame + phaseOffset;

  // Natural idle breathing & micro-motion (never static!)
  const breatheY = Math.sin(f * 0.11) * 3.5;
  const headBob = Math.sin(f * 0.11 - 0.5) * 2.5;
  const headTilt =
    expression === 'shocked'
      ? Math.sin(f * 0.4) * 2.5
      : expression === 'thinking' || expression === 'worried'
        ? -4 + Math.sin(f * 0.08) * 1.5
        : Math.sin(f * 0.07) * 2.2;

  // Natural eye blink every ~85 frames
  const blinkCycle = f % 88;
  const isBlinking = blinkCycle >= 82 && blinkCycle <= 85;

  // Talking mouth animation (smooth viseme cycling when speaking)
  const talkWave = isTalking
    ? 0.5 + 0.5 * Math.sin(f * 0.85) * Math.cos(f * 0.37)
    : 0;
  const mouthOpen = isTalking ? 4 + talkWave * 11 : 0;

  // Searching / busy arm oscillation
  const armWave = Math.sin(f * 0.35) * 12;
  const busyWave = Math.sin(f * 0.25) * 8;

  // Compute left/right arm joint angles/targets in local SVG coords (center X = 150)
  // Left shoulder at (150 - sw/2, 185), Right shoulder at (150 + sw/2, 185)
  const sw = d.shoulderWidth;
  const lShoulder = {x: 150 - sw / 2, y: 188};
  const rShoulder = {x: 150 + sw / 2, y: 188};

  let lElbow = {x: lShoulder.x - 24, y: 245};
  let lHand = {x: lShoulder.x - 20, y: 298};
  let rElbow = {x: rShoulder.x + 24, y: 245};
  let rHand = {x: rShoulder.x + 20, y: 298};

  if (pose === 'handOnHead') {
    lElbow = {x: lShoulder.x - 42, y: 170};
    lHand = {x: 112, y: 92};
    rElbow = {x: rShoulder.x + 36, y: 225};
    rHand = {x: rShoulder.x + 42, y: 268};
  } else if (pose === 'searching') {
    lElbow = {x: lShoulder.x - 36, y: 225 + armWave * 0.5};
    lHand = {x: lShoulder.x - 52, y: 252 - armWave};
    rElbow = {x: rShoulder.x + 36, y: 225 - armWave * 0.5};
    rHand = {x: rShoulder.x + 52, y: 252 + armWave};
  } else if (pose === 'busy') {
    lElbow = {x: lShoulder.x - 32, y: 230 + busyWave * 0.4};
    lHand = {x: 118, y: 255 + busyWave};
    rElbow = {x: rShoulder.x + 34, y: 225 - busyWave * 0.4};
    rHand = {x: 185, y: 248 - busyWave};
  } else if (pose === 'holdingPhone') {
    lElbow = {x: lShoulder.x - 26, y: 242};
    lHand = {x: lShoulder.x - 18, y: 295};
    rElbow = {x: rShoulder.x + 28, y: 235};
    rHand = {x: 196, y: 205 + Math.sin(f * 0.12) * 3};
  } else if (pose === 'pointing') {
    lElbow = {x: lShoulder.x - 26, y: 242};
    lHand = {x: lShoulder.x - 16, y: 295};
    rElbow = {x: rShoulder.x + 42, y: 208};
    rHand = {x: rShoulder.x + 76, y: 185 + Math.sin(f * 0.15) * 4};
  } else if (pose === 'thumbsUp') {
    lElbow = {x: lShoulder.x - 22, y: 245};
    lHand = {x: lShoulder.x - 14, y: 296};
    rElbow = {x: rShoulder.x + 36, y: 224};
    rHand = {x: rShoulder.x + 48, y: 178 + Math.sin(f * 0.15) * 3};
  } else if (pose === 'palmsUp') {
    lElbow = {x: lShoulder.x - 34, y: 228};
    lHand = {x: lShoulder.x - 54, y: 215 + Math.sin(f * 0.14) * 5};
    rElbow = {x: rShoulder.x + 34, y: 228};
    rHand = {x: rShoulder.x + 54, y: 215 - Math.sin(f * 0.14) * 5};
  }

  const eyeOffsetX = lookDir * 3.5;

  const renderHairBack = () => {
    switch (d.hairStyle) {
      case 'wavyBob':
        return (
          <path
            d="M95 102 C88 135, 92 162, 108 168 L192 168 C208 162, 212 135, 205 102 C200 62, 100 62, 95 102 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'highBun':
        return (
          <g>
            <circle cx="150" cy="40" r="24" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
            <path d="M138 35 Q150 28 162 35" stroke="#3B3E4D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path
              d="M98 100 C94 128, 104 148, 120 152 L180 152 C196 148, 206 128, 202 100 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
            />
          </g>
        );
      case 'ponytailGlasses':
        return (
          <g>
            {/* Long low ponytail to the side */}
            <path
              d="M192 104 C216 112, 224 146, 212 178 C204 176, 194 166, 192 148 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            <circle cx="195" cy="110" r="6" fill={d.topColor} stroke={INK} strokeWidth="2.5" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderHairFront = () => {
    switch (d.hairStyle) {
      case 'wavyBob':
        return (
          <g>
            <path
              d="M98 104 C98 62, 130 50, 155 52 C185 52, 202 72, 202 104 C190 88, 174 80, 154 78 C132 82, 114 90, 98 104 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Cute coral hairpin */}
            <rect x="176" y="74" width="16" height="6" rx="3" transform="rotate(20 176 74)" fill="#FF6B8B" stroke={INK} strokeWidth="2" />
          </g>
        );
      case 'highBun':
        return (
          <path
            d="M99 102 C100 62, 132 52, 150 52 C168 52, 200 62, 201 102 C188 84, 170 76, 150 78 C130 76, 112 84, 99 102 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'ponytailGlasses':
        return (
          <path
            d="M99 104 C99 64, 126 50, 150 50 C174 50, 201 64, 201 104 C188 86, 166 78, 146 78 C126 78, 110 88, 99 104 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'shortStubble':
        return (
          <path
            d="M100 100 C97 64, 125 46, 154 48 C185 48, 204 68, 200 100 C192 84, 178 76, 152 75 C126 74, 110 82, 100 100 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'doctorSaltPepper':
        return (
          <g>
            <path
              d="M99 100 C98 64, 126 48, 152 48 C182 48, 203 66, 201 100 C191 84, 176 76, 152 76 C128 76, 110 84, 99 100 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            {/* Silver temple streaks */}
            <path d="M101 92 C102 82, 106 78, 110 78" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            <path d="M199 92 C198 82, 194 78, 190 78" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderMouth = () => {
    if (isTalking) {
      return (
        <g>
          <ellipse
            cx="150"
            cy="141"
            rx={11 - talkWave * 2}
            ry={mouthOpen * 0.65}
            fill="#8E2430"
            stroke={INK}
            strokeWidth="3"
          />
          {mouthOpen > 7 && (
            <path
              d={`M${142} ${141 - mouthOpen * 0.3} Q150 ${141 - mouthOpen * 0.45} ${158} ${141 - mouthOpen * 0.3}`}
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
        </g>
      );
    }

    switch (expression) {
      case 'happy':
      case 'relieved':
        return (
          <path
            d="M137 137 Q150 150 163 137"
            fill="none"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        );
      case 'worried':
        return (
          <path
            d="M139 144 Q150 136 161 144"
            fill="none"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        );
      case 'shocked':
        return (
          <ellipse
            cx="150"
            cy="142"
            rx="8.5"
            ry="11"
            fill="#8E2430"
            stroke={INK}
            strokeWidth="3"
          />
        );
      case 'thinking':
        return (
          <path
            d="M141 141 Q151 140 159 138"
            fill="none"
            stroke={INK}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        );
      default:
        return (
          <path
            d="M140 139 Q150 144 160 139"
            fill="none"
            stroke={INK}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        );
    }
  };

  const renderEyebrows = () => {
    if (expression === 'worried') {
      return (
        <g stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M120 105 Q129 101 137 97" />
          <path d="M163 97 Q171 101 180 105" />
        </g>
      );
    }
    if (expression === 'shocked') {
      return (
        <g stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M119 96 Q129 88 139 95" />
          <path d="M161 95 Q171 88 181 96" />
        </g>
      );
    }
    if (expression === 'happy' || expression === 'relieved') {
      return (
        <g stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M120 99 Q129 94 138 98" />
          <path d="M162 98 Q171 94 180 99" />
        </g>
      );
    }
    return (
      <g stroke={INK} strokeWidth="3.3" strokeLinecap="round" fill="none">
        <path d="M120 101 Q129 98 138 100" />
        <path d="M162 100 Q171 98 180 101" />
      </g>
    );
  };

  const renderPropAtHand = (hand: {x: number; y: number}) => {
    if (prop === 'phone') {
      return (
        <g transform={`translate(${hand.x - 14}, ${hand.y - 44}) rotate(-8)`}>
          <rect x="0" y="0" width="32" height="56" rx="6" fill="#1E293B" stroke={INK} strokeWidth="3" />
          <rect x="3" y="5" width="26" height="44" rx="3" fill="#E0F2FE" />
          <circle cx="16" cy="24" r="6" fill={COLORS.brandGreen} />
        </g>
      );
    }
    if (prop === 'paper') {
      return (
        <g transform={`translate(${hand.x - 16}, ${hand.y - 26}) rotate(14)`}>
          <path d="M0 0 L32 4 L28 38 L-4 34 Z" fill="#FFFDF7" stroke={INK} strokeWidth="2.8" />
          <line x1="5" y1="10" x2="24" y2="12" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="4" y1="18" x2="22" y2="20" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="3" y1="26" x2="17" y2="28" stroke="#CBD5E1" strokeWidth="2.5" />
        </g>
      );
    }
    if (prop === 'wallet') {
      return (
        <g transform={`translate(${hand.x - 20}, ${hand.y - 16}) rotate(-10)`}>
          <rect x="0" y="0" width="38" height="26" rx="5" fill="#7C4A2D" stroke={INK} strokeWidth="3" />
          <rect x="22" y="8" width="16" height="10" rx="3" fill="#9A5E3B" stroke={INK} strokeWidth="2.2" />
          <circle cx="28" cy="13" r="2" fill="#FDE047" />
        </g>
      );
    }
    if (prop === 'clipboard') {
      return (
        <g transform={`translate(${hand.x - 20}, ${hand.y - 34}) rotate(8)`}>
          <rect x="0" y="0" width="40" height="52" rx="5" fill="#92400E" stroke={INK} strokeWidth="3" />
          <rect x="5" y="7" width="30" height="40" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <rect x="13" y="-3" width="14" height="8" rx="2" fill="#94A3B8" stroke={INK} strokeWidth="2" />
          <line x1="10" y1="18" x2="30" y2="18" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="10" y1="27" x2="27" y2="27" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="10" y1="36" x2="23" y2="36" stroke="#38BDF8" strokeWidth="2.5" />
        </g>
      );
    }
    return null;
  };

  return (
    <div
      style={{
        display: 'inline-block',
        transform: `scale(${flipX ? -scale : scale}, ${scale})`,
        transformOrigin: 'bottom center',
        ...style,
      }}
    >
      <svg
        width="300"
        height={upperBodyOnly ? 305 : 460}
        viewBox={upperBodyOnly ? '0 0 300 305' : '0 0 300 460'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ground shadow */}
        {!upperBodyOnly && (
          <ellipse cx="150" cy="442" rx="64" ry="12" fill="rgba(15, 23, 42, 0.14)" />
        )}

        {/* Legs & Shoes */}
        {!upperBodyOnly && (
          <g>
            {/* Left Leg */}
            <rect
              x="118"
              y="296"
              width="25"
              height="124"
              rx="12"
              fill={d.bottomColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            {/* Right Leg */}
            <rect
              x="157"
              y="296"
              width="25"
              height="124"
              rx="12"
              fill={d.bottomColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            {/* Shoes */}
            <path
              d="M108 422 C108 412, 122 410, 144 414 L144 432 C144 436, 112 436, 108 428 Z"
              fill={d.shoeColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            <path
              d="M156 414 C178 410, 192 412, 192 422 C188 436, 156 436, 156 432 Z"
              fill={d.shoeColor}
              stroke={INK}
              strokeWidth="3.5"
            />
          </g>
        )}

        {/* Torso + Arms + Head group with breathing */}
        <g transform={`translate(0, ${breatheY})`}>
          {/* Back Arm (Left) */}
          <path
            d={`M${lShoulder.x} ${lShoulder.y} Q${lElbow.x} ${lElbow.y} ${lHand.x} ${lHand.y}`}
            stroke={INK}
            strokeWidth="24"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${lShoulder.x} ${lShoulder.y} Q${lElbow.x} ${lElbow.y} ${lHand.x} ${lHand.y}`}
            stroke={d.skinColor}
            strokeWidth="17"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left sleeve */}
          <path
            d={`M${lShoulder.x} ${lShoulder.y} L${(lShoulder.x + lElbow.x) / 2} ${(lShoulder.y + lElbow.y) / 2}`}
            stroke={d.topColor}
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle cx={lHand.x} cy={lHand.y} r="11" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />

          {/* Torso / Shirt / Kurti / Coat */}
          {d.gender === 'female' ? (
            <path
              d={`M${150 - sw / 2} 182 C${150 - sw / 2 - 6} 215, ${150 - sw / 2 - 10} 275, ${150 - sw / 2 - 8} 308 L${150 + sw / 2 + 8} 308 C${150 + sw / 2 + 10} 275, ${150 + sw / 2 + 6} 215, ${150 + sw / 2} 182 Q150 170 ${150 - sw / 2} 182 Z`}
              fill={d.topColor}
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          ) : (
            <rect
              x={150 - sw / 2}
              y="176"
              width={sw}
              height="130"
              rx="22"
              fill={d.topColor}
              stroke={INK}
              strokeWidth="3.5"
            />
          )}

          {/* Top decorative accents */}
          {d.isDoctor ? (
            <g>
              {/* Shirt & Tie under Lab Coat */}
              <polygon points="134,176 166,176 150,235" fill={d.topAccent} stroke={INK} strokeWidth="2.8" />
              <polygon points="145,184 155,184 153,225 150,232 147,225" fill="#1E3A5F" stroke={INK} strokeWidth="2" />
              {/* Coat lapels */}
              <path d="M134 176 L124 220 L144 232" fill="#F8FAFC" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
              <path d="M166 176 L176 220 L156 232" fill="#F8FAFC" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
              {/* Stethoscope */}
              <path
                d="M122 178 C116 218, 128 242, 150 242 C172 242, 184 218, 178 178"
                stroke="#334155"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M150 242 L150 264" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="150" cy="268" r="9" fill={COLORS.brandCyan} stroke={INK} strokeWidth="2.8" />
            </g>
          ) : (
            <g>
              {/* Collar / Neckline detail */}
              <path
                d="M132 178 Q150 198 168 178"
                fill="none"
                stroke={d.topAccent}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {d.id === 'jiya' && (
                /* Subtle lavender scarf drape for Jiya */
                <path
                  d="M126 178 Q150 205 174 178 L168 232 Q150 218 134 232 Z"
                  fill={d.topAccent}
                  stroke={INK}
                  strokeWidth="2.6"
                  opacity="0.92"
                />
              )}
              {d.id === 'bill' && (
                /* Polo collar buttons */
                <g>
                  <line x1="150" y1="186" x2="150" y2="215" stroke={d.topAccent} strokeWidth="4" strokeLinecap="round" />
                  <circle cx="150" cy="196" r="2.2" fill="#FFFFFF" />
                  <circle cx="150" cy="207" r="2.2" fill="#FFFFFF" />
                </g>
              )}
            </g>
          )}

          {/* Neck */}
          <rect
            x="137"
            y="154"
            width="26"
            height="30"
            rx="10"
            fill={d.skinShadow}
            stroke={INK}
            strokeWidth="3.2"
          />

          {/* Head Group */}
          <g transform={`translate(0, ${headBob}) rotate(${headTilt} 150 135)`}>
            {renderHairBack()}

            {/* Ears */}
            <circle cx="101" cy="120" r="10" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
            <circle cx="199" cy="120" r="10" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
            {d.hasEarrings && (
              <>
                <circle cx="100" cy="131" r="4" fill="#FBBF24" stroke={INK} strokeWidth="2" />
                <circle cx="200" cy="131" r="4" fill="#FBBF24" stroke={INK} strokeWidth="2" />
              </>
            )}

            {/* Face oval */}
            <rect
              x="102"
              y="62"
              width="96"
              height="102"
              rx="46"
              fill={d.skinColor}
              stroke={INK}
              strokeWidth="3.5"
            />

            {/* Bill's neat light stubble */}
            {d.hairStyle === 'shortStubble' && (
              <path
                d="M107 132 C109 156, 128 164, 150 164 C172 164, 191 156, 193 132 C185 144, 170 150, 150 150 C130 150, 115 144, 107 132 Z"
                fill="rgba(30, 41, 59, 0.18)"
              />
            )}

            {/* Cheek blush */}
            <ellipse cx="118" cy="130" rx="9" ry="5" fill={d.cheekColor} opacity="0.45" />
            <ellipse cx="182" cy="130" rx="9" ry="5" fill={d.cheekColor} opacity="0.45" />

            {/* Eyes */}
            {isBlinking ? (
              <g stroke={INK} strokeWidth="3.5" strokeLinecap="round">
                <path d="M121 114 Q129 118 137 114" fill="none" />
                <path d="M163 114 Q171 118 179 114" fill="none" />
              </g>
            ) : (
              <g>
                {/* Left Eye */}
                <ellipse cx="129" cy="113" rx="9.5" ry={expression === 'shocked' ? 11.5 : 9.5} fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
                <circle cx={129 + eyeOffsetX} cy="113" r="5" fill={INK} />
                <circle cx={131 + eyeOffsetX} cy="110.5" r="2" fill="#FFFFFF" />
                {/* Right Eye */}
                <ellipse cx="171" cy="113" rx="9.5" ry={expression === 'shocked' ? 11.5 : 9.5} fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
                <circle cx={171 + eyeOffsetX} cy="113" r="5" fill={INK} />
                <circle cx={173 + eyeOffsetX} cy="110.5" r="2" fill="#FFFFFF" />
              </g>
            )}

            {/* Glasses for Jiya */}
            {d.hasGlasses && (
              <g stroke="#334155" strokeWidth="3.2" fill="rgba(255,255,255,0.16)">
                <circle cx="129" cy="113" r="15" />
                <circle cx="171" cy="113" r="15" />
                <line x1="144" y1="112" x2="156" y2="112" />
                <line x1="103" y1="110" x2="114" y2="112" />
                <line x1="186" y1="112" x2="197" y2="110" />
              </g>
            )}

            {renderEyebrows()}

            {/* Cute cartoon nose */}
            <path d="M148 117 Q144 126 151 128" fill="none" stroke={d.skinShadow} strokeWidth="3" strokeLinecap="round" />

            {renderMouth()}
            {renderHairFront()}
          </g>

          {/* Front Arm (Right) */}
          <path
            d={`M${rShoulder.x} ${rShoulder.y} Q${rElbow.x} ${rElbow.y} ${rHand.x} ${rHand.y}`}
            stroke={INK}
            strokeWidth="24"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${rShoulder.x} ${rShoulder.y} Q${rElbow.x} ${rElbow.y} ${rHand.x} ${rHand.y}`}
            stroke={d.skinColor}
            strokeWidth="17"
            strokeLinecap="round"
            fill="none"
          />
          {/* Right sleeve */}
          <path
            d={`M${rShoulder.x} ${rShoulder.y} L${(rShoulder.x + rElbow.x) / 2} ${(rShoulder.y + rElbow.y) / 2}`}
            stroke={d.topColor}
            strokeWidth="22"
            strokeLinecap="round"
          />

          {/* Held Prop */}
          {renderPropAtHand(rHand)}

          {/* Right Hand */}
          {pose === 'thumbsUp' ? (
            <g>
              <path
                d={`M${rHand.x - 4} ${rHand.y - 6} L${rHand.x - 2} ${rHand.y - 24} C${rHand.x - 2} ${rHand.y - 30}, ${rHand.x + 8} ${rHand.y - 30}, ${rHand.x + 8} ${rHand.y - 22} L${rHand.x + 7} ${rHand.y - 6} Z`}
                fill={d.skinColor}
                stroke={INK}
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <rect
                x={rHand.x - 11}
                y={rHand.y - 9}
                width="22"
                height="20"
                rx="8"
                fill={d.skinColor}
                stroke={INK}
                strokeWidth="3.2"
              />
            </g>
          ) : (
            <circle cx={rHand.x} cy={rHand.y} r="11" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
          )}
        </g>
      </svg>
    </div>
  );
};
