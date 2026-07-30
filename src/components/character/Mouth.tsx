import { MASCOT_THEME } from '../../shared/animation-tokens';
import type { TonguePhase } from './useTongueLoop';

interface MouthProps {
  tonguePhase: TonguePhase;
}

const TONGUE_EXTENDED_LENGTH = 45;
const TONGUE_RETRACTED_LENGTH = 15;
const TONGUE_RETRACTED_SCALE = 0.4;

export function Mouth({ tonguePhase }: MouthProps): JSX.Element {
  const isTongueActive = tonguePhase !== 'idle';
  const isExtended = tonguePhase === 'extend';

  const tongueLength = isExtended ? TONGUE_EXTENDED_LENGTH : tonguePhase === 'retract' ? TONGUE_RETRACTED_LENGTH : 0;
  const tongueScale = isExtended ? 1 : tonguePhase === 'retract' ? TONGUE_RETRACTED_SCALE : 0;

  return (
    <g id="character-mouth">
      {/* Closed mouth smile when tongue is idle */}
      {!isTongueActive && (
        <path
          d="M 60 92 Q 80 106 100 92"
          fill="none"
          stroke={MASCOT_THEME.strokeDark}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {/* Open mouth cavity when tongue is active */}
      {isTongueActive && (
        <path
          d="M 62 90 Q 80 114 98 90 Z"
          fill={MASCOT_THEME.strokeDark}
          stroke={MASCOT_THEME.strokeDark}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* Stretchy Tongue */}
      {isTongueActive && (
        <g
          style={{
            transformOrigin: '80px 92px',
            transform: `scale(${tongueScale})`,
            transition: 'transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <path
            d={`M 72 92 Q 80 ${92 + tongueLength} 88 92 Z`}
            fill={MASCOT_THEME.tongueFill}
            stroke={MASCOT_THEME.tongueStroke}
            strokeWidth="2"
          />
          {/* Cute tongue tip circle */}
          <circle cx="80" cy={92 + tongueLength - 2} r="8" fill={MASCOT_THEME.tongueFill} />
        </g>
      )}
    </g>
  );
}
