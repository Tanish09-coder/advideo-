import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../constants/theme';

interface SurePlusLogoProps {
  scale?: number;
  animate?: boolean;
  delayFrames?: number;
  style?: React.CSSProperties;
}

/**
 * Vector recreation of the official Sure+ logo:
 * - Rounded medical cross with cyan-blue upper-left and lime-green lower-right
 *   separated by a dynamic sweeping white checkmark.
 * - Bold dark-navy "Sure" wordmark and bright green "+" symbol.
 */
export const SurePlusLogo: React.FC<SurePlusLogoProps> = ({
  scale = 1,
  animate = false,
  delayFrames = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const localFrame = Math.max(0, frame - delayFrames);

  const iconScale = animate
    ? spring({frame: localFrame, fps, config: {damping: 12, stiffness: 140}})
    : 1;
  const wordX = animate
    ? interpolate(localFrame, [6, 22], [35, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const wordOpacity = animate
    ? interpolate(localFrame, [6, 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;
  const plusScale = animate
    ? spring({
        frame: Math.max(0, localFrame - 12),
        fps,
        config: {damping: 10, stiffness: 180},
      })
    : 1;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      <svg
        width="510"
        height="156"
        viewBox="0 0 510 156"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="spBlueGrad" x1="20" y1="10" x2="115" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00B5F1" />
            <stop offset="100%" stopColor="#0073BD" />
          </linearGradient>
          <linearGradient id="spGreenGrad" x1="40" y1="55" x2="145" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8FD142" />
            <stop offset="100%" stopColor="#3BB54A" />
          </linearGradient>
          <clipPath id="spCrossClip">
            <path d="M56 12C56 6.477 60.477 2 66 2H96C101.523 2 106 6.477 106 12V48H142C147.523 48 152 52.477 152 58V88C152 93.523 147.523 98 142 98H106V134C106 139.523 101.523 144 96 144H66C60.477 144 56 139.523 56 134V98H20C14.477 98 10 93.523 10 88V58C10 52.477 14.477 48 20 48H56V12Z" />
          </clipPath>
        </defs>

        {/* Cross + Checkmark Icon */}
        <g
          transform={`translate(81, 73) scale(${iconScale}) translate(-81, -73)`}
          clipPath="url(#spCrossClip)"
        >
          {/* Base Blue Cross */}
          <rect x="0" y="0" width="164" height="150" fill="url(#spBlueGrad)" />
          {/* Lower-right Green swoosh section */}
          <path
            d="M158 34C122 36 86 64 56 105L28 74L10 84L48 154H162V34Z"
            fill="url(#spGreenGrad)"
          />
          {/* Sweeping White Checkmark divider */}
          <path
            d="M22 73C35 81 47 93 56 104C83 66 119 42 156 35C119 37 82 55 56 85C46 76 34 69 22 73Z"
            fill="#FFFFFF"
          />
        </g>

        {/* Wordmark "Sure" */}
        <g
          opacity={wordOpacity}
          transform={`translate(${wordX}, 0)`}
        >
          <text
            x="182"
            y="108"
            fill={COLORS.brandNavy}
            fontFamily="Poppins, Plus Jakarta Sans, Segoe UI, Arial, sans-serif"
            fontWeight="800"
            fontSize="94"
            letterSpacing="-2"
          >
            Sure
          </text>
        </g>

        {/* Green "+" symbol */}
        <g
          transform={`translate(432, 78) scale(${plusScale}) translate(-432, -78)`}
        >
          <rect x="423" y="44" width="18" height="68" rx="4" fill="#5FC243" />
          <rect x="398" y="69" width="68" height="18" rx="4" fill="#5FC243" />
        </g>
      </svg>
    </div>
  );
};
