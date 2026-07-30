import { useEffect, useRef, useState } from 'react';
import { ANIMATION_TOKENS } from '../../shared/animation-tokens';

interface EyeOffset {
  x: number;
  y: number;
}

export function useCursorTrack(
  active: boolean,
  containerRef: React.RefObject<HTMLDivElement>,
): EyeOffset {
  const [offset, setOffset] = useState<EyeOffset>({ x: 0, y: 0 });
  const targetRef = useRef<EyeOffset>({ x: 0, y: 0 });
  const currentRef = useRef<EyeOffset>({ x: 0, y: 0 });
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      targetRef.current = { x: 0, y: 0 };
      currentRef.current = { x: 0, y: 0 };
      setOffset({ x: 0, y: 0 });
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const handleMouseMove = (e: MouseEvent): void => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 3; // Focus eyes near upper head

      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      const distance = Math.hypot(deltaX, deltaY);

      const maxOffset = ANIMATION_TOKENS.cursorTrack.maxOffsetPx;
      if (distance === 0) {
        targetRef.current = { x: 0, y: 0 };
      } else {
        const clampedDistance = Math.min(distance / 15, maxOffset);
        targetRef.current = {
          x: (deltaX / distance) * clampedDistance,
          y: (deltaY / distance) * clampedDistance,
        };
      }
    };

    const updatePosition = (): void => {
      const damp = ANIMATION_TOKENS.cursorTrack.dampFactor;
      const nextX = currentRef.current.x + (targetRef.current.x - currentRef.current.x) * damp;
      const nextY = currentRef.current.y + (targetRef.current.y - currentRef.current.y) * damp;

      currentRef.current = { x: nextX, y: nextY };
      setOffset({ x: Math.round(nextX * 100) / 100, y: Math.round(nextY * 100) / 100 });

      animFrameRef.current = requestAnimationFrame(updatePosition);
    };

    window.addEventListener('mousemove', handleMouseMove);
    animFrameRef.current = requestAnimationFrame(updatePosition);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [active, containerRef]);

  return offset;
}
