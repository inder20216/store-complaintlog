import { useState } from 'react';
import Login from './pages/Login';

export default function App() {
  const [session, setSession] = useState(null);

  if (!session) {
    return <Login onLogin={setSession} />;
  }

  // Placeholder — complaint form and dashboard come next
  return (
    <div style={{ padding: '32px', fontFamily: 'Segoe UI, sans-serif' }}>
      <h2>Welcome, {session.store?.name || session.email}</h2>
      <p style={{ color: '#64748b' }}>Store: {session.store?.code} — Complaint form coming next.</p>
      <button onClick={() => setSession(null)} style={{ marginTop: '16px', padding: '8px 16px', cursor: 'pointer' }}>
        Sign out
      </button>
    </div>
  );
}
