import { useState } from 'react';
import Login from './pages/Login';
import AppShell from './components/AppShell';
import Dashboard from './pages/Dashboard';
import LogComplaint from './pages/LogComplaint';
import TrackComplaints from './pages/Track';

const SESSION_KEY = 'vmm_sp_session';

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved._expiry || saved._expiry < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    const expiry = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, _expiry: expiry }));
  } catch {}
}

function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [page,    setPage]    = useState('dashboard');
  const [role,    setRole]    = useState('sm');

  if (!session) return (
    <Login onLogin={s => {
      saveSession(s);
      setSession(s);
      setPage('dashboard');
    }} />
  );

  const pageProps = { session, role };

  function handleStoreChange(store) {
    const updated = { ...session, store };
    saveSession(updated);
    setSession(updated);
  }

  return (
    <AppShell
      session={session}
      page={page}
      role={role}
      onNavigate={setPage}
      onRoleChange={setRole}
      onSignOut={() => { clearSession(); setSession(null); }}
      onStoreChange={handleStoreChange}
    >
      {page === 'dashboard' && <Dashboard       {...pageProps} onNavigate={setPage} />}
      {page === 'log'       && <LogComplaint    {...pageProps} onNavigate={setPage} />}
      {page === 'track'     && <TrackComplaints {...pageProps} />}
    </AppShell>
  );
}
