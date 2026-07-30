import { useRef } from 'react';
import { MASCOT_THEME } from '../../shared/animation-tokens';
import { Eyes } from './Eyes';
import { Mouth } from './Mouth';
import { useBlinkLoop } from './useBlinkLoop';
import { useCursorTrack } from './useCursorTrack';
import { useTongueLoop } from './useTongueLoop';

interface CharacterProps {
  active?: boolean;
}

export function Character({ active = true }: CharacterProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);

  const isBlinking = useBlinkLoop(active);
  const pupilOffset = useCursorTrack(active, containerRef);
  const tonguePhase = useTongueLoop(active);

  return (
    <div
      ref={containerRef}
      style={{
        width: 140,
        height: 120,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        width="140"
        height="120"
        viewBox="0 0 160 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Main Frog Head Body */}
        <path
          d="M 20 70 C 20 30, 140 30, 140 70 C 140 115, 20 115, 20 70 Z"
          fill={MASCOT_THEME.bodyFill}
          stroke={MASCOT_THEME.strokeDark}
          strokeWidth="4"
        />

        {/* Cheeks (Blush) */}
        <ellipse cx="38" cy="78" rx="9" ry="6" fill={MASCOT_THEME.blushPink} opacity="0.6" />
        <ellipse cx="122" cy="78" rx="9" ry="6" fill={MASCOT_THEME.blushPink} opacity="0.6" />

        {/* Eyes Component */}
        <Eyes isBlinking={isBlinking} pupilOffset={pupilOffset} />

        {/* Mouth & Tongue Component */}
        <Mouth tonguePhase={tonguePhase} />
      </svg>
    </div>
  );
}
