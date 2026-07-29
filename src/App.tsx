import { useEffect, useMemo, useState } from 'react';
import { onPopoverWillHide, onPopoverWillShow, togglePopover } from './ipc/client';

function App(): JSX.Element {
  const [popoverSignal, setPopoverSignal] = useState<'hidden' | 'visible'>('hidden');

  useEffect(() => {
    const unsubscribeShow = onPopoverWillShow(() => {
      setPopoverSignal('visible');
    });
    const unsubscribeHide = onPopoverWillHide(() => {
      setPopoverSignal('hidden');
    });

    return () => {
      unsubscribeShow();
      unsubscribeHide();
    };
  }, []);

  const statusMessage = useMemo(() => {
    return popoverSignal === 'visible'
      ? 'Popover show signal received from main process.'
      : 'Popover hide signal received from main process.';
  }, [popoverSignal]);

  return (
    <main
      style={{
        minHeight: '100vh',
        margin: 0,
        padding: 24,
        boxSizing: 'border-box',
        background: 'rgba(250, 250, 252, 0.92)',
        color: '#111827',
        fontFamily: 'Segoe UI, sans-serif',
      }}
    >
      <h1 style={{ margin: 0, fontSize: 20 }}>Frog Timer</h1>
      <p style={{ marginTop: 8, marginBottom: 0, fontSize: 14 }}>
        Runtime baseline loaded. Open and close this window from the tray icon.
      </p>
      <p style={{ marginTop: 8, marginBottom: 0, fontSize: 14 }}>{statusMessage}</p>
      <button
        type="button"
        onClick={() => {
          void togglePopover();
        }}
        style={{ marginTop: 16, padding: '8px 12px', fontSize: 14, cursor: 'pointer' }}
      >
        Toggle Popover (IPC)
      </button>
    </main>
  );
}

export default App;
