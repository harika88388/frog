import { useEffect, useState, type ReactNode } from 'react';
import { notifyPopoverHideComplete, onPopoverWillHide, onPopoverWillShow } from '../ipc/client';

interface PopoverFrameProps {
  children: ReactNode;
}

export function PopoverFrame({ children }: PopoverFrameProps): JSX.Element {
  const [animationState, setAnimationState] = useState<'hidden' | 'visible' | 'hiding'>('hidden');

  useEffect(() => {
    const unsubShow = onPopoverWillShow(() => {
      setAnimationState('visible');
    });

    const unsubHide = onPopoverWillHide(() => {
      setAnimationState('hiding');
    });

    return () => {
      unsubShow();
      unsubHide();
    };
  }, []);

  const handleTransitionEnd = (): void => {
    if (animationState === 'hiding') {
      setAnimationState('hidden');
      void notifyPopoverHideComplete();
    }
  };

  const cardClass = `popover-card ${
    animationState === 'visible' ? 'visible' : animationState === 'hiding' ? 'hiding' : ''
  }`;

  return (
    <div className="popover-container">
      <div className={cardClass} onTransitionEnd={handleTransitionEnd}>
        {children}
        <svg className="popover-beak" viewBox="0 0 16 10">
          <polygon points="0,0 16,0 8,10" />
        </svg>
      </div>
    </div>
  );
}
