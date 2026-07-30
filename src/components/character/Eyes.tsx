import { MASCOT_THEME } from '../../shared/animation-tokens';

interface EyesProps {
  isBlinking: boolean;
  pupilOffset: { x: number; y: number };
}

const EYE_CENTERS = [
  { id: 'left', x: 52, y: 48 },
  { id: 'right', x: 108, y: 48 },
] as const;

export function Eyes({ isBlinking, pupilOffset }: EyesProps): JSX.Element {
  const pupilTransform = `translate(${pupilOffset.x}px, ${pupilOffset.y}px)`;
  const eyeScaleY = isBlinking ? 0.08 : 1;

  return (
    <g id="character-eyes">
      {EYE_CENTERS.map((eye) => (
        <g key={eye.id}>
          {/* Eye Sclera (White) */}
          <ellipse
            cx={eye.x}
            cy={eye.y}
            rx="18"
            ry="18"
            fill={MASCOT_THEME.eyeWhite}
            stroke={MASCOT_THEME.strokeDark}
            strokeWidth="3"
            style={{
              transformOrigin: `${eye.x}px ${eye.y}px`,
              transform: `scaleY(${eyeScaleY})`,
              transition: 'transform 60ms linear',
            }}
          />
          {/* Pupil */}
          {!isBlinking && (
            <circle
              cx={eye.x}
              cy={eye.y}
              r="7.5"
              fill={MASCOT_THEME.strokeDark}
              style={{ transform: pupilTransform }}
            />
          )}
          {/* Catchlight */}
          {!isBlinking && (
            <circle
              cx={eye.x - 3}
              cy={eye.y - 3}
              r="2.5"
              fill={MASCOT_THEME.eyeWhite}
              style={{ transform: pupilTransform }}
            />
          )}
        </g>
      ))}
    </g>
  );
}
