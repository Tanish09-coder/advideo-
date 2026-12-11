import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CHARACTER_DESIGNS, CharacterId} from '../assets/characters/characterDefs';
import {COLORS} from '../constants/theme';

export type Expression = 'neutral' | 'happy' | 'frustrated' | 'panicked' | 'satisfied' | 'confident';

export type BillingAction =
  | 'stand'
  | 'walk'
  | 'sit'
  | 'writeBill'
  | 'digPapers'
  | 'typeComputer'
  | 'checkWatch'
  | 'headShake'
  | 'holdPhone'
  | 'welcome';

export type Facing = 'front' | 'right' | 'left';

interface BillingCharacterProps {
  characterId: CharacterId;
  action?: BillingAction;
  expression?: Expression;
  facing?: Facing;
  isTalking?: boolean;
  scale?: number;
  walkSpeed?: number;
  phaseOffset?: number;
  style?: React.CSSProperties;
}

const INK = COLORS.ink;
const deg2rad = (d: number) => (d * Math.PI) / 180;

function jointEnd(x: number, y: number, len: number, angleDeg: number) {
  const r = deg2rad(angleDeg);
  return {x: x + Math.sin(r) * len, y: y + Math.cos(r) * len};
}

export const BillingCharacter: React.FC<BillingCharacterProps> = ({
  characterId,
  action = 'stand',
  expression = 'neutral',
  facing = 'front',
  isTalking = false,
  scale = 1,
  walkSpeed = 0.28,
  phaseOffset = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const d = CHARACTER_DESIGNS[characterId];
  const f = frame + phaseOffset;

  const isWalking = action === 'walk';
  const isSitting = action === 'sit';
  const walkPhase = f * walkSpeed;
  const strideSin = isWalking ? Math.sin(walkPhase) : 0;
  const strideCos = isWalking ? Math.cos(walkPhase) : 0;

  const bodyBounceY = isWalking
    ? -Math.abs(Math.sin(walkPhase)) * 8
    : isSitting
      ? Math.sin(f * 0.08) * 1.6
      : Math.sin(f * 0.1) * 2.4;

  const torsoLean = isWalking ? 5 : action === 'digPapers' || action === 'writeBill' ? 7 : 0;
  const headBob = isWalking ? Math.sin(walkPhase * 2 - 0.5) * 2.2 : Math.sin(f * 0.1 - 0.5) * 1.8;
  const headShakeX = action === 'headShake' ? Math.sin(f * 0.35) * 7 : 0;
  const headTilt =
    action === 'headShake'
      ? Math.sin(f * 0.35) * 7
      : expression === 'frustrated'
        ? -4
        : Math.sin(f * 0.07) * 1.6;

  const blinkCycle = f % 88;
  const isBlinking = blinkCycle >= 82 && blinkCycle <= 85;
  const talkWave = isTalking ? 0.5 + 0.5 * Math.sin(f * 0.9) * Math.cos(f * 0.37) : 0;
  const mouthOpen = isTalking ? 4 + talkWave * 10 : 0;

  const dir = facing === 'right' ? 1 : facing === 'left' ? -1 : 0;
  const faceShiftX = dir * 10 + headShakeX;

  const hipCenterY = (isSitting ? 324 : 304) + bodyBounceY;
  const shoulderY = (isSitting ? 214 : 194) + bodyBounceY;
  const sh = facing === 'front' ? d.shoulderHalf : d.shoulderHalf * 0.62;

  const lHip = {x: 160 - (facing === 'front' ? 18 : 8), y: hipCenterY};
  const rHip = {x: 160 + (facing === 'front' ? 18 : 8), y: hipCenterY};

  let lThighDeg = 0;
  let lKneeBend = 0;
  let rThighDeg = 0;
  let rKneeBend = 0;

  if (isWalking) {
    const fDir = dir === 0 ? 1 : dir;
    lThighDeg = strideSin * 26 * fDir;
    rThighDeg = -strideSin * 26 * fDir;
    lKneeBend = Math.max(0, -strideCos * 32) * fDir;
    rKneeBend = Math.max(0, strideCos * 32) * fDir;
  } else if (isSitting) {
    const sDir = dir === 0 ? 1 : dir;
    lThighDeg = 82 * sDir;
    rThighDeg = 82 * sDir;
    lKneeBend = 82 * sDir;
    rKneeBend = 82 * sDir;
  }

  const lKnee = jointEnd(lHip.x, lHip.y, 62, lThighDeg);
  const lAnkle = jointEnd(lKnee.x, lKnee.y, 62, lThighDeg - lKneeBend);
  const rKnee = jointEnd(rHip.x, rHip.y, 62, rThighDeg);
  const rAnkle = jointEnd(rKnee.x, rKnee.y, 62, rThighDeg - rKneeBend);

  const lShoulder = {x: 160 - sh, y: shoulderY};
  const rShoulder = {x: 160 + sh, y: shoulderY};

  let lUpperDeg = -10;
  let lForeDeg = -4;
  let rUpperDeg = 10;
  let rForeDeg = 4;

  if (isWalking) {
    const fDir = dir === 0 ? 1 : dir;
    lUpperDeg = -strideSin * 24 * fDir - (dir === 0 ? 8 : 0);
    lForeDeg = lUpperDeg + 16 * fDir;
    rUpperDeg = strideSin * 24 * fDir + (dir === 0 ? 8 : 0);
    rForeDeg = rUpperDeg + 16 * fDir;
  } else if (isSitting) {
    const sDir = dir === 0 ? 1 : dir;
    lUpperDeg = 14 * sDir;
    lForeDeg = 55 * sDir;
    rUpperDeg = 18 * sDir;
    rForeDeg = 60 * sDir;
  } else if (action === 'writeBill') {
    const scribble = Math.sin(f * 0.7) * 8;
    lUpperDeg = -22;
    lForeDeg = -64;
    rUpperDeg = 28 + scribble * 0.4;
    rForeDeg = -55 + scribble;
  } else if (action === 'digPapers') {
    const dig = Math.sin(f * 0.55) * 18;
    lUpperDeg = -34 + dig * 0.5;
    lForeDeg = -80 + dig;
    rUpperDeg = -26 - dig * 0.5;
    rForeDeg = -68 - dig;
  } else if (action === 'typeComputer') {
    const tap = Math.sin(f * 0.5) * 6;
    lUpperDeg = -24;
    lForeDeg = -75 + tap;
    rUpperDeg = -20;
    rForeDeg = -70 - tap;
  } else if (action === 'checkWatch') {
    lUpperDeg = -24;
    lForeDeg = 96;
    rUpperDeg = 14;
    rForeDeg = 4;
  } else if (action === 'headShake') {
    lUpperDeg = -22;
    lForeDeg = 38;
    rUpperDeg = 22;
    rForeDeg = -38;
  } else if (action === 'holdPhone') {
    lUpperDeg = -10;
    lForeDeg = -4;
    rUpperDeg = 34;
    rForeDeg = 124 + Math.sin(f * 0.14) * 3;
  } else if (action === 'welcome') {
    lUpperDeg = -16;
    lForeDeg = -10;
    rUpperDeg = 64;
    rForeDeg = 82 + Math.sin(f * 0.18) * 6;
  }

  const lElbow = jointEnd(lShoulder.x, lShoulder.y, 48, lUpperDeg);
  const lHand = jointEnd(lElbow.x, lElbow.y, 46, lForeDeg);
  const rElbow = jointEnd(rShoulder.x, rShoulder.y, 48, rUpperDeg);
  const rHand = jointEnd(rElbow.x, rElbow.y, 46, rForeDeg);

  const renderHairBack = () => {
    if (d.hairStyle === 'wavyBob') {
      return (
        <path
          d={`M${105 + faceShiftX * 0.25} 102 C98 135, 102 162, 118 168 L202 168 C218 162, 222 135, 215 102 C210 62, 110 62, 105 102 Z`}
          fill={d.hairColor}
          stroke={INK}
          strokeWidth="3.5"
        />
      );
    }
    if (d.hairStyle === 'receptionistBun' || d.hairStyle === 'elderHair') {
      return (
        <g>
          <circle cx={160 - dir * 8} cy="44" r="22" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
          <path d="M108 100 C104 128, 114 148, 130 152 L190 152 C206 148, 216 128, 212 100 Z" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
        </g>
      );
    }
    return null;
  };

  const renderHairFront = () => {
    if (d.hairStyle === 'doctorSaltPepper') {
      return (
        <g>
          <path d="M109 100 C108 64, 136 48, 162 48 C192 48, 213 66, 211 100 C201 84, 186 76, 162 76 C138 76, 120 84, 109 100 Z" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
          <path d="M111 92 C112 82, 116 78, 120 78" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <path d="M209 92 C208 82, 204 78, 200 78" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    }
    if (d.hairStyle === 'wavyBob') {
      return (
        <g>
          <path d="M108 104 C108 62, 140 50, 165 52 C195 52, 212 72, 212 104 C200 88, 184 80, 164 78 C142 82, 124 90, 108 104 Z" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
          <rect x={182 + faceShiftX * 0.35} y="74" width="16" height="6" rx="3" transform={`rotate(20 ${182 + faceShiftX * 0.35} 74)`} fill="#FF6B8B" stroke={INK} strokeWidth="2" />
        </g>
      );
    }
    return (
      <path d="M109 102 C110 62, 140 48, 162 50 C188 50, 211 66, 211 102 C198 84, 180 76, 160 76 C138 76, 120 84, 109 102 Z" fill={d.hairColor} stroke={INK} strokeWidth="3.5" />
    );
  };

  const renderMouth = () => {
    const mx = 160 + faceShiftX;
    if (isTalking) {
      return <ellipse cx={mx} cy="141" rx={10 - talkWave * 2} ry={mouthOpen * 0.6} fill="#8E2430" stroke={INK} strokeWidth="3" />;
    }
    if (expression === 'happy' || expression === 'satisfied' || expression === 'confident') {
      return <path d={`M${mx - 12} 137 Q${mx} 149 ${mx + 12} 137`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
    }
    if (expression === 'frustrated' || expression === 'panicked') {
      return <path d={`M${mx - 10} 144 Q${mx} 137 ${mx + 10} 144`} fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />;
    }
    return <path d={`M${mx - 9} 139 Q${mx} 144 ${mx + 9} 139`} fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />;
  };

  const renderShoe = (ankle: {x: number; y: number}, legDeg: number) => {
    const shoeDir = dir === -1 ? -1 : 1;
    const tilt = isWalking ? -legDeg * 0.35 : 0;
    return (
      <g transform={`translate(${ankle.x}, ${ankle.y}) rotate(${tilt}) scale(${shoeDir}, 1)`}>
        <path d="M-10 -2 L14 -2 C24 -2, 28 6, 26 14 L-12 14 C-16 14, -16 2, -10 -2 Z" fill={d.shoeColor} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    );
  };

  return (
    <div style={{display: 'inline-block', transform: `scale(${scale})`, transformOrigin: 'bottom center', ...style}}>
      <svg width="320" height="480" viewBox="0 0 320 480" fill="none" xmlns="http://www.w3.org/2000/svg">
        {!isSitting && (
          <ellipse cx="160" cy="448" rx={isWalking ? 62 - Math.abs(strideSin) * 8 : 58} ry="12" fill="rgba(15, 23, 42, 0.15)" />
        )}
        <path d={`M${lHip.x} ${lHip.y} L${lKnee.x} ${lKnee.y} L${lAnkle.x} ${lAnkle.y}`} stroke={INK} strokeWidth="29" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${lHip.x} ${lHip.y} L${lKnee.x} ${lKnee.y} L${lAnkle.x} ${lAnkle.y}`} stroke={d.bottomColor} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {renderShoe(lAnkle, isSitting ? 0 : lThighDeg)}

        <path d={`M${rHip.x} ${rHip.y} L${rKnee.x} ${rKnee.y} L${rAnkle.x} ${rAnkle.y}`} stroke={INK} strokeWidth="29" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${rHip.x} ${rHip.y} L${rKnee.x} ${rKnee.y} L${rAnkle.x} ${rAnkle.y}`} stroke={d.bottomColor} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {renderShoe(rAnkle, isSitting ? 0 : rThighDeg)}

        <g transform={`rotate(${torsoLean} 160 ${hipCenterY})`}>
          <path d={`M${lShoulder.x} ${lShoulder.y} L${lElbow.x} ${lElbow.y} L${lHand.x} ${lHand.y}`} stroke={INK} strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M${lShoulder.x} ${lShoulder.y} L${lElbow.x} ${lElbow.y} L${lHand.x} ${lHand.y}`} stroke={d.skinColor} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M${lShoulder.x} ${lShoulder.y} L${lElbow.x} ${lElbow.y}`} stroke={d.topColor} strokeWidth="20" strokeLinecap="round" />
          <circle cx={lHand.x} cy={lHand.y} r="10.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />

          {action === 'checkWatch' && (
            <rect x={lHand.x - 10} y={lHand.y - 6} width="14" height="12" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          )}

          {d.gender === 'female' ? (
            <path d={`M${160 - sh} ${shoulderY - 6} C${160 - sh - 6} ${shoulderY + 30}, ${160 - sh - 8} ${hipCenterY - 26}, ${160 - sh - 6} ${hipCenterY + 6} L${160 + sh + 6} ${hipCenterY + 6} C${160 + sh + 8} ${hipCenterY - 26}, ${160 + sh + 6} ${shoulderY + 30}, ${160 + sh} ${shoulderY - 6} Q160 ${shoulderY - 18} ${160 - sh} ${shoulderY - 6} Z`} fill={d.topColor} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
          ) : (
            <rect x={160 - sh} y={shoulderY - 12} width={sh * 2} height={hipCenterY - shoulderY + 18} rx="22" fill={d.topColor} stroke={INK} strokeWidth="3.5" />
          )}

          {d.isDoctor ? (
            <g>
              <polygon points={`${145 + faceShiftX * 0.25},${shoulderY - 10} ${175 + faceShiftX * 0.25},${shoulderY - 10} ${160 + faceShiftX * 0.25},${shoulderY + 48}`} fill={d.topAccent} stroke={INK} strokeWidth="2.6" />
              <path d={`M${132 + faceShiftX * 0.2} ${shoulderY - 8} C128 ${shoulderY + 34}, 138 ${shoulderY + 54}, 160 ${shoulderY + 54} C182 ${shoulderY + 54}, 192 ${shoulderY + 34}, ${188 + faceShiftX * 0.2} ${shoulderY - 8}`} stroke="#334155" strokeWidth="4.8" strokeLinecap="round" fill="none" />
              <circle cx="160" cy={shoulderY + 74} r="8.5" fill={COLORS.brandCyan} stroke={INK} strokeWidth="2.8" />
            </g>
          ) : (
            <path d={`M${142 + faceShiftX * 0.25} ${shoulderY - 8} Q${160 + faceShiftX * 0.25} ${shoulderY + 12} ${178 + faceShiftX * 0.25} ${shoulderY - 8}`} fill="none" stroke={d.topAccent} strokeWidth="5" strokeLinecap="round" />
          )}

          <rect x="147" y={shoulderY - 34} width="26" height="30" rx="10" fill={d.skinShadow} stroke={INK} strokeWidth="3.2" />

          <g transform={`translate(0, ${bodyBounceY + headBob + (isSitting ? 20 : 0)}) rotate(${headTilt} 160 135)`}>
            {renderHairBack()}
            <circle cx={111 + faceShiftX * 0.2} cy="120" r="9.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
            <circle cx={209 + faceShiftX * 0.2} cy="120" r="9.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
            <rect x="112" y="62" width="96" height="102" rx="46" fill={d.skinColor} stroke={INK} strokeWidth="3.5" />

            <ellipse cx={128 + faceShiftX * 0.5} cy="130" rx="8.5" ry="4.5" fill={d.cheekColor} opacity="0.42" />
            <ellipse cx={192 + faceShiftX * 0.5} cy="130" rx="8.5" ry="4.5" fill={d.cheekColor} opacity="0.42" />

            {isBlinking ? (
              <g stroke={INK} strokeWidth="3.5" strokeLinecap="round">
                <path d={`M${131 + faceShiftX} 114 Q${139 + faceShiftX} 118 ${147 + faceShiftX} 114`} fill="none" />
                <path d={`M${173 + faceShiftX} 114 Q${181 + faceShiftX} 118 ${189 + faceShiftX} 114`} fill="none" />
              </g>
            ) : (
              <g>
                <ellipse cx={139 + faceShiftX} cy="113" rx="9" ry="9" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
                <circle cx={139 + faceShiftX + dir * 3} cy="113" r="4.8" fill={INK} />
                <circle cx={141 + faceShiftX + dir * 3} cy="110.5" r="1.8" fill="#FFFFFF" />
                <ellipse cx={181 + faceShiftX} cy="113" rx="9" ry="9" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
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

            <g stroke={INK} strokeWidth="3.4" strokeLinecap="round" fill="none">
              {expression === 'frustrated' || expression === 'panicked' ? (
                <>
                  <path d={`M${130 + faceShiftX} 96 L${148 + faceShiftX} 104`} />
                  <path d={`M${172 + faceShiftX} 104 L${190 + faceShiftX} 96`} />
                </>
              ) : (
                <>
                  <path d={`M${130 + faceShiftX} 100 Q${139 + faceShiftX} 96 ${148 + faceShiftX} 99`} />
                  <path d={`M${172 + faceShiftX} 99 Q${181 + faceShiftX} 96 ${190 + faceShiftX} 100`} />
                </>
              )}
            </g>

            <path d={`M${158 + faceShiftX} 117 Q${154 + faceShiftX} 126 ${161 + faceShiftX} 128`} fill="none" stroke={d.skinShadow} strokeWidth="3" strokeLinecap="round" />
            {renderMouth()}
            {renderHairFront()}
          </g>

          <path d={`M${rShoulder.x} ${rShoulder.y} L${rElbow.x} ${rElbow.y} L${rHand.x} ${rHand.y}`} stroke={INK} strokeWidth="23" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M${rShoulder.x} ${rShoulder.y} L${rElbow.x} ${rElbow.y} L${rHand.x} ${rHand.y}`} stroke={d.skinColor} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={`M${rShoulder.x} ${rShoulder.y} L${rElbow.x} ${rElbow.y}`} stroke={d.topColor} strokeWidth="20" strokeLinecap="round" />

          {action === 'holdPhone' && (
            <g transform={`translate(${rHand.x - 14}, ${rHand.y - 44}) rotate(-8)`}>
              <rect x="0" y="0" width="30" height="52" rx="6" fill="#1E293B" stroke={INK} strokeWidth="3" />
              <rect x="3" y="5" width="24" height="40" rx="3" fill="#DCF8C6" />
              <circle cx="15" cy="22" r="5.5" fill={COLORS.whatsappLight} />
            </g>
          )}
          <circle cx={rHand.x} cy={rHand.y} r="10.5" fill={d.skinColor} stroke={INK} strokeWidth="3.2" />
        </g>
      </svg>
    </div>
  );
};
