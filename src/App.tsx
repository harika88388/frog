function App(): JSX.Element {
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
    </main>
  );
}

export default App;
