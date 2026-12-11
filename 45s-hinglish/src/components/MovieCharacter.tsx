import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CHARACTER_DESIGNS, CharacterId} from '../assets/characters/characterDefs';
import {COLORS} from '../constants/theme';

export type Expression = 'neutral' | 'happy' | 'worried' | 'shocked' | 'relieved' | 'thinking';

export type MovieAction =
  | 'stand'
  | 'walk'
  | 'checkWatch'
  | 'handOnHead'
  | 'reachPhone'
  | 'holdPhone'
  | 'digBag'
  | 'shrug'
  | 'pointClipboard'
  | 'flipWallet'
  | 'wave';

export type Facing = 'front' | 'right' | 'left';

interface MovieCharacterProps {
  characterId: CharacterId;
  action?: MovieAction;
  expression?: Expression;
  facing?: Facing;
  isTalking?: boolean;
  scale?: number;
  walkSpeed?: number;
  reachProgress?: number; // 0..1 for smooth reach/grab/wave
  phaseOffset?: number;
  style?: React.CSSProperties;
}

const INK = COLORS.ink;
const deg2rad = (d: number) => (d * Math.PI) / 180;

function jointEnd(x: number, y: number, len: number, angleDeg: number) {
  const r = deg2rad(angleDeg);
  return {
    x: x + Math.sin(r) * len,
    y: y + Math.cos(r) * len,
  };
}

/**
 * Full-body articulated 2-joint skeletal character rig.
 * Supports smooth walking cycles (thigh+knee+foot + counter-swinging arms),
 * 3/4 profile turnarounds (facing left/right/front), reaching, digging,
 * holding phones, flipping wallets, waving, blinking, and audio-synced speech.
 */
export const MovieCharacter: React.FC<MovieCharacterProps> = ({
  characterId,
  action = 'stand',
  expression = 'neutral',
  facing = 'front',
  isTalking = false,
  scale = 1,
  walkSpeed = 0.28,
  reachProgress = 1,
  phaseOffset = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const d = CHARACTER_DESIGNS[characterId];
  const f = frame + phaseOffset;

  const isWalking = action === 'walk';
  const walkPhase = f * walkSpeed;
  const strideSin = isWalking ? Math.sin(walkPhase) : 0;
  const strideCos = isWalking ? Math.cos(walkPhase) : 0;

  // Vertical bounce on double frequency of walk cycle, or gentle breathing when standing
  const bodyBounceY = isWalking
    ? -Math.abs(Math.sin(walkPhase)) * 9
    : Math.sin(f * 0.11) * 3;

  // Forward torso lean when walking or digging/reaching
  const torsoLean = isWalking
    ? 5
    : action === 'digBag'
      ? 10 + Math.sin(f * 0.35) * 3
      : action === 'reachPhone'
        ? 8 * reachProgress
        : expression === 'shocked'
          ? -5
          : 0;

  // Head tilt & bob
  const headBob = isWalking ? Math.sin(walkPhase * 2 - 0.5) * 2.5 : Math.sin(f * 0.11 - 0.5) * 2;
  const headTilt =
    expression === 'shocked'
      ? Math.sin(f * 0.45) * 3
      : expression === 'worried' || expression === 'thinking'
        ? -4 + Math.sin(f * 0.1) * 2
        : Math.sin(f * 0.08) * 2;

  // Eye blink
  const blinkCycle = f % 86;
  const isBlinking = blinkCycle >= 81 && blinkCycle <= 84;

  // Speech mouth animation
  const talkWave = isTalking ? 0.5 + 0.5 * Math.sin(f * 0.9) * Math.cos(f * 0.37) : 0;
  const mouthOpen = isTalking ? 4 + talkWave * 11 : 0;

  // Profile offset for 3/4 view (right = +1, left = -1, front = 0)
  const dir = facing === 'right' ? 1 : facing === 'left' ? -1 : 0;
  const faceShiftX = dir * 10;

  // Skeletal anchor points (SVG 320x480, ground at y=448, center x=160)
  const hipCenterY = 304 + bodyBounceY;
  const shoulderY = 194 + bodyBounceY;
  const sh = facing === 'front' ? d.shoulderHalf : d.shoulderHalf * 0.62;

  // Hips (left & right)
  const lHip = {x: 160 - (facing === 'front' ? 18 : 8), y: hipCenterY};
  const rHip = {x: 160 + (facing === 'front' ? 18 : 8), y: hipCenterY};

  // Leg kinematics (angles in degrees from downward vertical; + = forward toward +X when facing right/front)
  let lThighDeg = 0;
  let lKneeBend = 0;
  let rThighDeg = 0;
  let rKneeBend = 0;

  if (isWalking) {
    const swingAmp = 28;
    const fDir = dir === 0 ? 1 : dir;
    lThighDeg = strideSin * swingAmp * fDir;
    rThighDeg = -strideSin * swingAmp * fDir;
    // Knee bends backward as leg lifts behind/passes through
    lKneeBend = Math.max(0, -strideCos * 34) * fDir;
    rKneeBend = Math.max(0, strideCos * 34) * fDir;
  }

  const thighLen = 62;
  const shinLen = 62;
  const lKnee = jointEnd(lHip.x, lHip.y, thighLen, lThighDeg);
  const lAnkle = jointEnd(lKnee.x, lKnee.y, shinLen, lThighDeg - lKneeBend);
  const rKnee = jointEnd(rHip.x, rHip.y, thighLen, rThighDeg);
  const rAnkle = jointEnd(rKnee.x, rKnee.y, shinLen, rThighDeg - rKneeBend);

  // Shoulders
  const lShoulder = {x: 160 - sh, y: shoulderY};
  const rShoulder = {x: 160 + sh, y: shoulderY};

  // Arm kinematics
  let lUpperDeg = -10;
  let lForeDeg = -4;
  let rUpperDeg = 10;
  let rForeDeg = 4;

  const armLen1 = 48;
  const armLen2 = 46;

  if (isWalking) {
    const fDir = dir === 0 ? 1 : dir;
    lUpperDeg = -strideSin * 26 * fDir - (dir === 0 ? 8 : 0);
    lForeDeg = lUpperDeg + 18 * fDir;
    rUpperDeg = strideSin * 26 * fDir + (dir === 0 ? 8 : 0);
    rForeDeg = rUpperDeg + 18 * fDir;
  } else if (action === 'checkWatch') {
    lUpperDeg = -26;
    lForeDeg = 98;
    rUpperDeg = 14;
    rForeDeg = 6;
  } else if (action === 'handOnHead') {
    lUpperDeg = -132;
    lForeDeg = 126;
    rUpperDeg = 18;
    rForeDeg = 8;
  } else if (action === 'reachPhone') {
    lUpperDeg = -12;
    lForeDeg = -4;
    const rTarget = 74 * reachProgress;
    rUpperDeg = 12 + rTarget * 0.7;
    rForeDeg = 18 + rTarget * 0.9;
  } else if (action === 'holdPhone') {
    lUpperDeg = -10;
    lForeDeg = -2;
    rUpperDeg = 32;
    rForeDeg = 125 + Math.sin(f * 0.14) * 4;
  } else if (action === 'digBag') {
    const dig = Math.sin(f * 0.48) * 16;
    lUpperDeg = 54 + dig * 0.4;
    lForeDeg = 110 + dig;
    rUpperDeg = 68 - dig * 0.4;
    rForeDeg = 118 - dig;
  } else if (action === 'shrug') {
    lUpperDeg = -46;
    lForeDeg = -96;
    rUpperDeg = 46;
    rForeDeg = 96;
  } else if (action === 'pointClipboard') {
    lUpperDeg = -24;
    lForeDeg = -60;
    rUpperDeg = 52;
    rForeDeg = 92 + Math.sin(f * 0.2) * 6;
  } else if (action === 'flipWallet') {
    const flip = Math.sin(f * 0.42) * 14;
    lUpperDeg = -24;
    lForeDeg = 44;
    rUpperDeg = 26 + flip * 0.4;
    rForeDeg = -32 + flip;
  } else if (action === 'wave') {
    lUpperDeg = -12;
    lForeDeg = -4;
    rUpperDeg = 136;
    rForeDeg = 152 + Math.sin(f * 0.55) * 24;
  }

  const lElbow = jointEnd(lShoulder.x, lShoulder.y, armLen1, lUpperDeg);
  const lHand = jointEnd(lElbow.x, lElbow.y, armLen2, lForeDeg);
  const rElbow = jointEnd(rShoulder.x, rShoulder.y, armLen1, rUpperDeg);
  const rHand = jointEnd(rElbow.x, rElbow.y, armLen2, rForeDeg);

  const renderHairBack = () => {
    switch (d.hairStyle) {
      case 'wavyBob':
        return (
          <path
            d={`M${105 + faceShiftX * 0.3} 102 C98 135, 102 162, 118 168 L202 168 C218 162, 222 135, 215 102 C210 62, 110 62, 105 102 Z`}
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'highBun':
        return (
          <g>
            <circle cx={160 - dir * 6} cy="40" r="24" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
            <path d={`M${148 - dir * 6} 35 Q${160 - dir * 6} 28 ${172 - dir * 6} 35`} stroke="#3B3E4D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path
              d="M108 100 C104 128, 114 148, 130 152 L190 152 C206 148, 216 128, 212 100 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
            />
          </g>
        );
      case 'ponytailGlasses':
        return (
          <g>
            <path
              d={`M${dir > 0 ? 114 : 204} 104 C${dir > 0 ? 90 : 228} 112, ${dir > 0 ? 82 : 236} 146, ${dir > 0 ? 94 : 224} 178 C${dir > 0 ? 104 : 216} 176, ${dir > 0 ? 114 : 204} 166, ${dir > 0 ? 114 : 202} 148 Z`}
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            <circle cx={dir > 0 ? 112 : 205} cy="110" r="6" fill={d.topColor} stroke={INK} strokeWidth="2.5" />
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
              d="M108 104 C108 62, 140 50, 165 52 C195 52, 212 72, 212 104 C200 88, 184 80, 164 78 C142 82, 124 90, 108 104 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <rect x={182 + faceShiftX * 0.4} y="74" width="16" height="6" rx="3" transform={`rotate(20 ${182 + faceShiftX * 0.4} 74)`} fill="#FF6B8B" stroke={INK} strokeWidth="2" />
          </g>
        );
      case 'highBun':
        return (
          <path
            d="M109 102 C110 62, 142 52, 160 52 C178 52, 210 62, 211 102 C198 84, 180 76, 160 78 C140 76, 122 84, 109 102 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'ponytailGlasses':
        return (
          <path
            d="M109 104 C109 64, 136 50, 160 50 C184 50, 211 64, 211 104 C198 86, 176 78, 156 78 C136 78, 120 88, 109 104 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'shortStubble':
        return (
          <path
            d="M110 100 C107 64, 135 46, 164 48 C195 48, 214 68, 210 100 C202 84, 188 76, 162 75 C136 74, 120 82, 110 100 Z"
            fill={d.hairColor}
            stroke={INK}
            strokeWidth="3.5"
          />
        );
      case 'doctorSaltPepper':
        return (
          <g>
            <path
              d="M109 100 C108 64, 136 48, 162 48 C192 48, 213 66, 211 100 C201 84, 186 76, 162 76 C138 76, 120 84, 109 100 Z"
              fill={d.hairColor}
              stroke={INK}
              strokeWidth="3.5"
            />
            <path d="M111 92 C112 82, 116 78, 120 78" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
            <path d="M209 92 C208 82, 204 78, 200 78" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
    }
  };

  const renderMouth = () => {
    const mx = 160 + faceShiftX;
    if (isTalking) {
      return (
        <g>
          <ellipse cx={mx} cy="141" rx={10.5 - talkWave * 2} ry={mouthOpen * 0.65} fill="#8E2430" stroke={INK} strokeWidth="3" />
          {mouthOpen > 7 && (
            <path
              d={`M${mx - 7} ${141 - mouthOpen * 0.3} Q${mx} ${141 - mouthOpen * 0.45} ${mx + 7} ${141 - mouthOpen * 0.3}`}
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
        </g>
      );
    }
    if (expression === 'happy' || expression === 'relieved') {
      return <path d={`M${mx - 12} 137 Q${mx} 149 ${mx + 12} 137`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    }
    if (expression === 'worried') {
      return <path d={`M${mx - 10} 144 Q${mx} 136 ${mx + 10} 144`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    }
    if (expression === 'shocked') {
      return <ellipse cx={mx} cy="142" rx="8" ry="10.5" fill="#8E2430" stroke={INK} strokeWidth="3" />;
    }
    return <path d={`M${mx - 9} 139 Q${mx} 144 ${mx + 9} 139`} fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />;
  };

  const renderShoe = (ankle: {x: number; y: number}, legDeg: number) => {
    const shoeDir = dir === -1 ? -1 : 1;
    const tilt = isWalking ? -legDeg * 0.35 : 0;
    return (
      <g transform={`translate(${ankle.x}, ${ankle.y}) rotate(${tilt}) scale(${shoeDir}, 1)`}>
        <path
          d="M-10 -2 L14 -2 C24 -2, 28 6, 26 14 L-12 14 C-16 14, -16 2, -10 -2 Z"
          fill={d.shoeColor}
          stroke={INK}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <div
      style={{
        display: 'inline-block',
        transform: `scale(${scale})`,
        transformOrigin: 'bottom center',
        ...style,
      }}
    >
      <svg width="320" height="480" viewBox="0 0 320 480" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Dynamic ground shadow */}
        <ellipse
          cx="160"
          cy="448"
          rx={isWalking ? 64 - Math.abs(strideSin) * 8 : 60}
          ry="12"
          fill="rgba(15, 23, 42, 0.16)"
        />

        {/* Back Leg (Left) */}
        <path
          d={`M${lHip.x} ${lHip.y} L${lKnee.x} ${lKnee.y} L${lAnkle.x} ${lAnkle.y}`}
          stroke={INK}
          strokeWidth="29"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d={`M${lHip.x} ${lHip.y} L${lKnee.x} ${lKnee.y} L${lAnkle.x} ${lAnkle.y}`}
          stroke={d.bottomColor}
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {renderShoe(lAnkle, lThighDeg)}

        {/* Front Leg (Right) */}
        <path
          d={`M${rHip.x} ${rHip.y} L${rKnee.x} ${rKnee.y} L${rAnkle.x} ${rAnkle.y}`}
          stroke={INK}
          strokeWidth="29"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d={`M${rHip.x} ${rHip.y} L${rKnee.x} ${rKnee.y} L${rAnkle.x} ${rAnkle.y}`}
          stroke={d.bottomColor}
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {renderShoe(rAnkle, rThighDeg)}

        {/* Upper Body (with lean & bounce) */}
        <g transform={`rotate(${torsoLean} 160 ${hipCenterY})`}>
          {/* Back Arm (Left) */}
          <path
            d={`M${lShoulder.x} ${lShoulder.y} L${lElbow.x} ${lElbow.y} L${lHand.x} ${lHand.y}`}
            stroke={INK}
            strokeWidth="23"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d={`M${lShoulder.x} ${lShoulder.y} L${lElbow.x} ${lElbow.y} L${lHand.x} ${lHand.y}`}
            stroke={d.skinColor}
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d={`M${lShoulder.x} ${lShoulder.y} L${lElbow.x} ${lElbow.y}`}
            stroke={d.topColor}
            strokeWidth="20"
            strokeLinecap="round"
          />
          <circle cx={lHand.x} cy={lHand.y} r="10.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />

          {/* Watch on Left Wrist when checking watch */}
          {action === 'checkWatch' && (
            <rect x={lHand.x - 10} y={lHand.y - 6} width="14" height="12" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          )}

          {/* Torso */}
          {d.gender === 'female' ? (
            <path
              d={`M${160 - sh} ${shoulderY - 6} C${160 - sh - 6} ${shoulderY + 30}, ${160 - sh - 8} ${hipCenterY - 26}, ${160 - sh - 6} ${hipCenterY + 6} L${160 + sh + 6} ${hipCenterY + 6} C${160 + sh + 8} ${hipCenterY - 26}, ${160 + sh + 6} ${shoulderY + 30}, ${160 + sh} ${shoulderY - 6} Q160 ${shoulderY - 18} ${160 - sh} ${shoulderY - 6} Z`}
              fill={d.topColor}
              stroke={INK}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          ) : (
            <rect
              x={160 - sh}
              y={shoulderY - 12}
              width={sh * 2}
              height={hipCenterY - shoulderY + 18}
              rx="22"
              fill={d.topColor}
              stroke={INK}
              strokeWidth="3.5"
            />
          )}

          {/* Outfit Details */}
          {d.isDoctor ? (
            <g>
              <polygon
                points={`${145 + faceShiftX * 0.3},${shoulderY - 10} ${175 + faceShiftX * 0.3},${shoulderY - 10} ${160 + faceShiftX * 0.3},${shoulderY + 48}`}
                fill={d.topAccent}
                stroke={INK}
                strokeWidth="2.6"
              />
              <path
                d={`M${132 + faceShiftX * 0.2} ${shoulderY - 8} C${128} ${shoulderY + 34}, ${138} ${shoulderY + 54}, 160 ${shoulderY + 54} C182 ${shoulderY + 54}, 192 ${shoulderY + 34}, ${188 + faceShiftX * 0.2} ${shoulderY - 8}`}
                stroke="#334155"
                strokeWidth="4.8"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="160" cy={shoulderY + 74} r="8.5" fill={COLORS.brandCyan} stroke={INK} strokeWidth="2.8" />
            </g>
          ) : (
            <path
              d={`M${142 + faceShiftX * 0.3} ${shoulderY - 8} Q${160 + faceShiftX * 0.3} ${shoulderY + 12} ${178 + faceShiftX * 0.3} ${shoulderY - 8}`}
              fill="none"
              stroke={d.topAccent}
              strokeWidth="5"
              strokeLinecap="round"
            />
          )}

          {/* Neck */}
          <rect x="147" y={shoulderY - 34} width="26" height="30" rx="10" fill={d.skinShadow} stroke={INK} strokeWidth="3.2" />

          {/* Head */}
          <g transform={`translate(0, ${bodyBounceY + headBob}) rotate(${headTilt} 160 135)`}>
            {renderHairBack()}
            <circle cx={111 + faceShiftX * 0.2} cy="120" r="9.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
            <circle cx={209 + faceShiftX * 0.2} cy="120" r="9.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
            {d.hasEarrings && (
              <>
                <circle cx={110 + faceShiftX * 0.2} cy="130" r="3.8" fill="#FBBF24" stroke={INK} strokeWidth="2" />
                <circle cx={210 + faceShiftX * 0.2} cy="130" r="3.8" fill="#FBBF24" stroke={INK} strokeWidth="2" />
              </>
            )}

            <rect x="112" y="62" width="96" height="102" rx="46" fill={d.skinColor} stroke={INK} strokeWidth="3.5" />

            {d.hairStyle === 'shortStubble' && (
              <path
                d="M117 132 C119 156, 138 164, 160 164 C182 164, 201 156, 203 132 C195 144, 180 150, 160 150 C140 150, 125 144, 117 132 Z"
                fill="rgba(30, 41, 59, 0.18)"
              />
            )}

            <ellipse cx={128 + faceShiftX * 0.6} cy="130" rx="8.5" ry="4.5" fill={d.cheekColor} opacity="0.45" />
            <ellipse cx={192 + faceShiftX * 0.6} cy="130" rx="8.5" ry="4.5" fill={d.cheekColor} opacity="0.45" />

            {/* Eyes */}
            {isBlinking ? (
              <g stroke={INK} strokeWidth="3.5" strokeLinecap="round">
                <path d={`M${131 + faceShiftX} 114 Q${139 + faceShiftX} 118 ${147 + faceShiftX} 114`} fill="none" />
                <path d={`M${173 + faceShiftX} 114 Q${181 + faceShiftX} 118 ${189 + faceShiftX} 114`} fill="none" />
              </g>
            ) : (
              <g>
                <ellipse cx={139 + faceShiftX} cy="113" rx="9" ry={expression === 'shocked' ? 11 : 9} fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
                <circle cx={139 + faceShiftX + dir * 3} cy="113" r="4.8" fill={INK} />
                <circle cx={141 + faceShiftX + dir * 3} cy="110.5" r="1.8" fill="#FFFFFF" />

                <ellipse cx={181 + faceShiftX} cy="113" rx="9" ry={expression === 'shocked' ? 11 : 9} fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
                <circle cx={181 + faceShiftX + dir * 3} cy="113" r="4.8" fill={INK} />
                <circle cx={183 + faceShiftX + dir * 3} cy="110.5" r="1.8" fill="#FFFFFF" />
              </g>
            )}

            {d.hasGlasses && (
              <g stroke="#334155" strokeWidth="3.2" fill="rgba(255,255,255,0.16)">
                <circle cx={139 + faceShiftX} cy="113" r="14.5" />
                <circle cx={181 + faceShiftX} cy="113" r="14.5" />
                <line x1={153.5 + faceShiftX} y1="112" x2={166.5 + faceShiftX} y2="112" />
              </g>
            )}

            {/* Eyebrows */}
            <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
              {expression === 'worried' ? (
                <>
                  <path d={`M${130 + faceShiftX} 105 Q${139 + faceShiftX} 101 ${147 + faceShiftX} 97`} />
                  <path d={`M${173 + faceShiftX} 97 Q${181 + faceShiftX} 101 ${190 + faceShiftX} 105`} />
                </>
              ) : expression === 'shocked' ? (
                <>
                  <path d={`M${129 + faceShiftX} 95 Q${139 + faceShiftX} 87 ${149 + faceShiftX} 94`} />
                  <path d={`M${171 + faceShiftX} 94 Q${181 + faceShiftX} 87 ${191 + faceShiftX} 95`} />
                </>
              ) : (
                <>
                  <path d={`M${130 + faceShiftX} 100 Q${139 + faceShiftX} 96 ${148 + faceShiftX} 99`} />
                  <path d={`M${172 + faceShiftX} 99 Q${181 + faceShiftX} 96 ${190 + faceShiftX} 100`} />
                </>
              )}
            </g>

            {/* Nose */}
            <path d={`M${158 + faceShiftX} 117 Q${154 + faceShiftX} 126 ${161 + faceShiftX} 128`} fill="none" stroke={d.skinShadow} strokeWidth="3" strokeLinecap="round" />

            {renderMouth()}
            {renderHairFront()}
          </g>

          {/* Front Arm (Right) */}
          <path
            d={`M${rShoulder.x} ${rShoulder.y} L${rElbow.x} ${rElbow.y} L${rHand.x} ${rHand.y}`}
            stroke={INK}
            strokeWidth="23"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d={`M${rShoulder.x} ${rShoulder.y} L${rElbow.x} ${rElbow.y} L${rHand.x} ${rHand.y}`}
            stroke={d.skinColor}
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d={`M${rShoulder.x} ${rShoulder.y} L${rElbow.x} ${rElbow.y}`}
            stroke={d.topColor}
            strokeWidth="20"
            strokeLinecap="round"
          />

          {/* Held Props in Hand */}
          {action === 'holdPhone' && (
            <g transform={`translate(${rHand.x - 14}, ${rHand.y - 44}) rotate(-8)`}>
              <rect x="0" y="0" width="30" height="52" rx="6" fill="#1E293B" stroke={INK} strokeWidth="3" />
              <rect x="3" y="5" width="24" height="40" rx="3" fill="#E0F2FE" />
              <circle cx="15" cy="22" r="5.5" fill={COLORS.brandGreen} />
            </g>
          )}
          {action === 'pointClipboard' && (
            <g transform={`translate(${lHand.x - 20}, ${lHand.y - 34}) rotate(8)`}>
              <rect x="0" y="0" width="38" height="48" rx="5" fill="#92400E" stroke={INK} strokeWidth="3" />
              <rect x="5" y="7" width="28" height="36" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
              <line x1="10" y1="18" x2="28" y2="18" stroke="#CBD5E1" strokeWidth="2.5" />
              <line x1="10" y1="27" x2="24" y2="27" stroke="#38BDF8" strokeWidth="2.5" />
            </g>
          )}
          {action === 'flipWallet' && (
            <g transform={`translate(${rHand.x - 20}, ${rHand.y - 14}) rotate(-12)`}>
              <rect x="0" y="0" width="38" height="24" rx="5" fill="#7C4A2D" stroke={INK} strokeWidth="3" />
              <rect x="20" y="6" width="16" height="10" rx="3" fill="#9A5E3B" stroke={INK} strokeWidth="2" />
            </g>
          )}

          <circle cx={rHand.x} cy={rHand.y} r="10.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
        </g>
      </svg>
    </div>
  );
};
