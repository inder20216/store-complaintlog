import { useState, useEffect, useRef } from 'react';
import { sp, isDomainAllowed } from '../api/sp';
import vmmLogo from '../assets/vmm-logo.png';

const RESEND_COOLDOWN = 60;

// ── Background decorative icons ──────────────────────────────────────────────
function BgDecor({ dark = true }) {
  const icons = [
    { x: '4%',  y: '10%', size: 90, rot: -10, path: 'M19 6H14V4h-4v2H5C3.9 6 3 6.9 3 8v11c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 13H5V8h14v11zM9 12H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zM9 15H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z' },
    { x: '82%', y: '6%',  size: 80, rot: 12,  path: 'M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z' },
    { x: '88%', y: '62%', size: 70, rot: 8,   path: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z' },
    { x: '5%',  y: '72%', size: 65, rot: 20,  path: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z' },
    { x: '78%', y: '82%', size: 55, rot: -8,  path: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z' },
    { x: '50%', y: '4%',  size: 60, rot: 0,   path: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z' },
    { x: '2%',  y: '44%', size: 55, rot: 5,   path: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z' },
    { x: '90%', y: '32%', size: 50, rot: -15, path: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z' },
  ];
  const iconColor = dark ? 'white' : '#1e3d58';
  const iconOpacity = dark ? 0.07 : 0.06;
  const circleColor = dark ? 'rgba(255,255,255,0.05)' : 'rgba(30,61,88,0.07)';
  return (
    <div style={{ position:'fixed', inset:0, overflow:'hidden', pointerEvents:'none', zIndex:0 }}>
      {icons.map((ic, i) => (
        <svg key={i} width={ic.size} height={ic.size} viewBox="0 0 24 24" fill={iconColor}
          style={{ position:'absolute', left:ic.x, top:ic.y, opacity:iconOpacity, transform:`rotate(${ic.rot}deg)` }}>
          <path d={ic.path} />
        </svg>
      ))}
      <div style={{ position:'absolute', width:300, height:300, borderRadius:'50%', border:`1px solid ${circleColor}`, top:'15%', left:'-5%' }} />
      <div style={{ position:'absolute', width:200, height:200, borderRadius:'50%', border:`1px solid ${circleColor}`, bottom:'10%', right:'-3%' }} />
      <div style={{ position:'absolute', width:150, height:150, borderRadius:'50%', background:circleColor, top:'55%', left:'40%' }} />
    </div>
  );
}

// ── Help Modal ────────────────────────────────────────────────────────────────
const ISSUE_TYPES = [
  { id: 'login', label: '🔐  Not able to login',  placeholder: 'Please describe your login issue — which email you used, what error message you see, and when it started happening.' },
  { id: 'other', label: '⚙️  Other issue',        placeholder: 'Tell us what challenge you are facing — complaint not showing, wrong store details, feature not working, etc.' },
];

function HelpModal({ prefillEmail, onClose }) {
  const [issueType, setIssueType] = useState('login');
  const [name,      setName]      = useState('');
  const [email,     setEmail]     = useState(prefillEmail || '');
  const [message,   setMessage]   = useState('');
  const [loading,   setLoading]   = useState(false);
  const [sent,      setSent]      = useState(false);
  const [error,     setError]     = useState('');

  const placeholder = ISSUE_TYPES.find(t => t.id === issueType)?.placeholder || '';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim()) return setError('Please describe your issue before sending.');
    setLoading(true); setError('');
    try {
      const BASE = import.meta.env.VITE_PHP_BASE;
      const res  = await fetch(`${BASE}/sp-help-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), issue_type: issueType, message: message.trim() }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to send');
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={ms.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="help-modal" style={ms.modal}>
        {/* Header */}
        <div className="modal-head" style={ms.modalHeader}>
          <div>
            <div style={ms.modalTitle}>Contact Helpdesk</div>
            <div style={ms.modalSub}>We'll get back to you shortly</div>
          </div>
          <button onClick={onClose} style={ms.closeBtn} aria-label="Close">✕</button>
        </div>

        {sent ? (
          <div style={ms.successBox}>
            <div style={ms.successIcon}>✓</div>
            <div style={ms.successTitle}>Message sent!</div>
            <div style={ms.successText}>Your request has been sent to the VMM Helpdesk. Someone will reach out to you soon.</div>
            <button onClick={onClose} style={{ ...ms.submitBtn, marginTop: '20px' }}>Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form" style={ms.modalForm}>
            {/* Issue type selector */}
            <div style={ms.issueSelectorLabel}>What do you need help with?</div>
            <div style={ms.issueRow}>
              {ISSUE_TYPES.map(t => (
                <button
                  key={t.id} type="button"
                  onClick={() => setIssueType(t.id)}
                  style={{ ...ms.issueBtn, ...(issueType === t.id ? ms.issueBtnActive : {}) }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Name + Email */}
            <div className="field-row" style={ms.fieldRow}>
              <div style={ms.fieldHalf}>
                <label style={ms.label}>Your Name</label>
                <input value={name} onChange={e => setName(e.target.value)}
                  placeholder="Enter your name" style={ms.input} disabled={loading} />
              </div>
              <div style={ms.fieldHalf}>
                <label style={ms.label}>Your Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="yourname@vishalretail.co.in" style={ms.input} disabled={loading} />
              </div>
            </div>

            {/* Message */}
            <label style={ms.label}>Describe your issue</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)}
              placeholder={placeholder} style={ms.textarea} rows={4} disabled={loading} />

            {error && <div style={ms.error}>{error}</div>}

            <button type="submit" style={ms.submitBtn} disabled={loading || !message.trim()}>
              {loading ? 'Sending…' : 'Send to Helpdesk →'}
            </button>
            <div style={ms.helpdeskNote}>
              Sends to: vmm.helpdesk@openmind.in · FM is copied automatically if your store is identified
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ── Main Login ────────────────────────────────────────────────────────────────
export default function Login({ onLogin }) {
  const [mode,       setMode]       = useState('password'); // 'password' | 'otp'
  // Password tab
  const [pwEmail,    setPwEmail]    = useState('');
  const [password,   setPassword]   = useState('');
  const [showPw,     setShowPw]     = useState(false);
  // OTP tab
  const [step,       setStep]       = useState('email');
  const [otpEmail,   setOtpEmail]   = useState('');
  const [otp,        setOtp]        = useState(['', '', '', '', '', '']);
  const [cooldown,   setCooldown]   = useState(0);
  const [pwSentInfo, setPwSentInfo] = useState('');
  // Common
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [showHelp,   setShowHelp]   = useState(false);
  const [darkBg,     setDarkBg]     = useState(true);

  const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  function switchMode(m) {
    setMode(m);
    setError('');
    setPwSentInfo('');
    setStep('email');
    setOtp(['', '', '', '', '', '']);
    if (m === 'otp' && pwEmail && !otpEmail) setOtpEmail(pwEmail);
    if (m === 'password' && otpEmail && !pwEmail) setPwEmail(otpEmail);
  }

  // ── Password login ──────────────────────────────────────────────────────────
  async function handlePasswordLogin(e) {
    e.preventDefault();
    setError('');
    const trimmed = pwEmail.trim().toLowerCase();
    if (!trimmed || !password) return setError('Please enter your email and password.');
    if (!isDomainAllowed(trimmed)) return setError('Only @openmind.in and @vishalretail.co.in emails are allowed.');
    setLoading(true);
    try {
      const data = await sp.loginWithPassword(trimmed, password);
      onLogin({ email: trimmed, store: data.store, token: data.token });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ── OTP flow ────────────────────────────────────────────────────────────────
  function startCooldown() {
    setCooldown(RESEND_COOLDOWN);
    timerRef.current = setInterval(() => {
      setCooldown(c => { if (c <= 1) { clearInterval(timerRef.current); return 0; } return c - 1; });
    }, 1000);
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    const trimmed = otpEmail.trim().toLowerCase();
    if (!trimmed) return setError('Please enter your work email address.');
    if (!isDomainAllowed(trimmed)) return setError('Only @openmind.in and @vishalretail.co.in emails are allowed.');
    setLoading(true);
    try {
      await sp.sendOtp(trimmed);
      setStep('otp');
      startCooldown();
      setTimeout(() => otpRefs[0].current?.focus(), 100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0) return;
    setError(''); setOtp(['', '', '', '', '', '']);
    setLoading(true);
    try {
      await sp.sendOtp(otpEmail.trim().toLowerCase());
      startCooldown();
      setTimeout(() => otpRefs[0].current?.focus(), 100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(index, val) {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp]; next[index] = val.slice(-1); setOtp(next);
    if (val && index < 5) otpRefs[index + 1].current?.focus();
  }

  function handleOtpKeyDown(index, e) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs[index - 1].current?.focus();
  }

  function handleOtpPaste(e) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = [...otp];
    pasted.split('').forEach((d, i) => { if (i < 6) next[i] = d; });
    setOtp(next);
    otpRefs[Math.min(pasted.length, 5)].current?.focus();
  }

  async function handleVerify(e) {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) return setError('Please enter the complete 6-digit code.');
    setError(''); setLoading(true);
    try {
      const data = await sp.verifyOtp(otpEmail.trim().toLowerCase(), code);
      if (data.password_sent) {
        setPwSentInfo('Your login password has been emailed to you. Use it next time to skip OTP.');
        setTimeout(() => {
          onLogin({ email: otpEmail.trim().toLowerCase(), store: data.store, token: data.token });
        }, 2800);
      } else {
        onLogin({ email: otpEmail.trim().toLowerCase(), store: data.store, token: data.token });
      }
    } catch (err) {
      setError(err.message);
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => otpRefs[0].current?.focus(), 50);
    } finally {
      setLoading(false);
    }
  }

  const currentEmail = mode === 'password' ? pwEmail : otpEmail;

  return (
    <>
      <div className="login-page" style={{ ...S.page, background: darkBg ? 'linear-gradient(135deg, #0d1b2a 0%, #1b2f4a 55%, #1e3d58 100%)' : '#eef2f8' }}>
        <BgDecor dark={darkBg} />
        <button onClick={() => setDarkBg(d => !d)} style={{ ...S.themeToggle, background: darkBg ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)', color: darkBg ? '#fff' : '#374151' }} title="Toggle background">
          {darkBg ? '☀️' : '🌙'}
        </button>

        <div className="login-card" style={S.card}>
          {/* Header */}
          <div className="header-pad" style={S.header}>
            <img src={vmmLogo} alt="Vishal Mega Mart" style={S.clientLogo} />
          </div>

          {/* Mode switcher */}
          <div style={S.modeSwitcher}>
            <button type="button" onClick={() => switchMode('password')}
              style={{ ...S.modeBtn, ...(mode === 'password' ? S.modeBtnActive : {}) }}>
              🔑 Password
            </button>
            <button type="button" onClick={() => switchMode('otp')}
              style={{ ...S.modeBtn, ...(mode === 'otp' ? S.modeBtnActive : {}) }}>
              📱 OTP
            </button>
          </div>

          {mode === 'password' ? (
            /* ── Password login ── */
            <form onSubmit={handlePasswordLogin} className="form-pad" style={S.form}>
              <div style={S.stepTitle}>Sign in with password</div>
              <div style={S.stepSub}>Enter your work email and portal password</div>

              <label style={S.label}>Work Email</label>
              <input
                type="email" value={pwEmail}
                onChange={e => setPwEmail(e.target.value)}
                placeholder="yourname@vishalretail.co.in"
                style={S.input} autoFocus disabled={loading}
              />

              <label style={S.label}>Password</label>
              <div style={S.pwWrap}>
                <input
                  type={showPw ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{ ...S.input, marginBottom: 0, paddingRight: '44px' }}
                  disabled={loading}
                />
                <button type="button" onClick={() => setShowPw(v => !v)} style={S.pwToggle} tabIndex={-1}>
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>

              {error && <div style={{ ...S.error, marginTop: '12px' }}>{error}</div>}

              <button type="submit" style={{ ...S.btn, marginTop: '20px' }} disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>

              <div style={S.switchHint}>
                New user or forgot password?{' '}
                <button type="button" onClick={() => switchMode('otp')} style={S.switchLink}>
                  Use OTP to get a password →
                </button>
              </div>
            </form>
          ) : (
            /* ── OTP flow ── */
            step === 'email' ? (
              <form onSubmit={handleSendOtp} className="form-pad" style={S.form}>
                <div style={S.stepTitle}>Sign in with OTP</div>
                <div style={S.stepSub}>
                  Enter your work email to receive a one-time code.{' '}
                  <strong>A login password will also be emailed to you.</strong>
                </div>

                <label style={S.label}>Work Email</label>
                <input
                  type="email" value={otpEmail}
                  onChange={e => setOtpEmail(e.target.value)}
                  placeholder="yourname@vishalretail.co.in"
                  style={S.input} autoFocus disabled={loading}
                />

                {error && <div style={S.error}>{error}</div>}

                <button type="submit" style={S.btn} disabled={loading}>
                  {loading ? 'Sending code…' : 'Send OTP →'}
                </button>

                <div style={S.switchHint}>
                  Already have a password?{' '}
                  <button type="button" onClick={() => switchMode('password')} style={S.switchLink}>
                    Sign in with password →
                  </button>
                </div>
              </form>
            ) : pwSentInfo ? (
              /* ── Password sent success screen ── */
              <div style={S.pwSentBox}>
                <div style={S.pwSentIcon}>✓</div>
                <div style={S.pwSentTitle}>Logged in!</div>
                <div style={S.pwSentText}>{pwSentInfo}</div>
                <div style={S.pwSentSub}>Taking you to your dashboard…</div>
              </div>
            ) : (
              <form onSubmit={handleVerify} className="form-pad" style={S.form}>
                <div style={S.stepTitle}>Enter verification code</div>
                <div style={S.stepSub}>
                  We sent a 6-digit code to <strong>{otpEmail}</strong>
                </div>
                <button type="button"
                  onClick={() => { setStep('email'); setError(''); setOtp(['','','','','','']); }}
                  style={S.changeEmail}>
                  ← Change email
                </button>

                <div className="otp-row" style={S.otpRow} onPaste={handleOtpPaste}>
                  {otp.map((d, i) => (
                    <input key={i} ref={otpRefs[i]}
                      className="otp-box"
                      type="text" inputMode="numeric" maxLength={1}
                      value={d}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      style={{ ...S.otpBox, ...(d ? S.otpBoxFilled : {}) }}
                      disabled={loading}
                    />
                  ))}
                </div>

                {error && <div style={S.error}>{error}</div>}

                <button type="submit" style={S.btn} disabled={loading || otp.join('').length < 6}>
                  {loading ? 'Verifying…' : 'Verify & Continue →'}
                </button>

                <div style={S.resendRow}>
                  <span style={S.resendLabel}>Didn't receive the code?</span>
                  {cooldown > 0
                    ? <span style={S.resendCooldown}>Resend in {cooldown}s</span>
                    : <button type="button" onClick={handleResend} style={S.resendBtn} disabled={loading}>Resend OTP</button>
                  }
                </div>
              </form>
            )
          )}

          <div style={S.footer}>
            Having trouble?{' '}
            <button type="button" onClick={() => setShowHelp(true)} style={S.helpLink}>
              Contact VMM Helpdesk
            </button>
          </div>
        </div>

        {/* Powered by — outside the card */}
        <div style={S.poweredBy}>
          <span style={{ ...S.poweredByText, color: darkBg ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }}>Powered by</span>
          <img src="https://raw.githubusercontent.com/inder20216/openmind-assets/main/logo.png" alt="OpenMind Logo" style={S.poweredByLogo} />
        </div>
      </div>

      {showHelp && <HelpModal prefillEmail={currentEmail} onClose={() => setShowHelp(false)} />}
    </>
  );
}

// ── Login Styles ──────────────────────────────────────────────────────────────
const S = {
  page: {
    minHeight: '100dvh',
    background: 'linear-gradient(135deg, #0d1b2a 0%, #1b2f4a 55%, #1e3d58 100%)',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '24px',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    position: 'relative',
  },
  themeToggle: {
    position: 'fixed', top: '16px', right: '16px',
    border: 'none', borderRadius: '50%',
    width: '40px', height: '40px', fontSize: '18px',
    cursor: 'pointer', zIndex: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(8px)',
    transition: 'background 0.3s',
  },
  card: {
    background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '440px',
    boxShadow: '0 24px 64px rgba(0,0,0,0.4)', overflow: 'hidden', position: 'relative', zIndex: 1,
  },
  header: {
    background: 'linear-gradient(135deg, #122A4D, #159A8C)',
    padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  clientLogo: {
    maxHeight: '56px', maxWidth: '240px', objectFit: 'contain',
    filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))',
  },
  modeSwitcher: {
    display: 'flex', background: '#f8fafc', borderBottom: '1px solid #e2e8f0',
  },
  modeBtn: {
    flex: 1, padding: '14px 8px', border: 'none', background: 'transparent',
    fontSize: '14px', fontWeight: '600', cursor: 'pointer',
    color: '#64748b', letterSpacing: '0.3px',
    borderBottom: '3px solid transparent',
    transition: 'all 0.15s',
  },
  modeBtnActive: {
    color: '#0F766E', borderBottomColor: '#0F766E', background: '#fff',
  },
  form: { padding: '28px 32px 24px', display: 'flex', flexDirection: 'column' },
  stepTitle: { fontSize: '18px', fontWeight: '700', color: '#111827', marginBottom: '6px' },
  stepSub:   { fontSize: '13px', color: '#4B5563', marginBottom: '22px', lineHeight: '1.6' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151', letterSpacing: '0.4px', marginBottom: '8px', display: 'block' },
  input: {
    width: '100%', padding: '13px 14px', fontSize: '15px',
    border: '1.5px solid #D9DEE3', borderRadius: '8px', outline: 'none',
    boxSizing: 'border-box', color: '#111827', marginBottom: '20px',
  },
  pwWrap: { position: 'relative', marginBottom: '0' },
  pwToggle: {
    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '0',
    color: '#94a3b8', lineHeight: 1,
  },
  error: {
    background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626',
    borderRadius: '8px', padding: '10px 14px', fontSize: '13px', marginBottom: '16px',
  },
  btn: {
    width: '100%', padding: '14px',
    background: 'linear-gradient(135deg, #122A4D, #0F766E)',
    color: '#fff', border: 'none', borderRadius: '8px',
    fontSize: '15px', fontWeight: '600', cursor: 'pointer', letterSpacing: '0.3px',
    transition: 'background 0.2s',
  },
  switchHint: { fontSize: '13px', color: '#64748b', marginTop: '16px', textAlign: 'center' },
  switchLink: { background: 'none', border: 'none', color: '#0F766E', fontSize: '13px', cursor: 'pointer', padding: '0', fontWeight: '600' },
  changeEmail: { background: 'none', border: 'none', color: '#0F766E', fontSize: '13px', cursor: 'pointer', padding: '0', marginBottom: '24px', textAlign: 'left', fontWeight: '500' },
  otpRow:      { display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' },
  otpBox: {
    width: '52px', height: '58px', textAlign: 'center',
    fontSize: '24px', fontWeight: '700',
    border: '2px solid #D9DEE3', borderRadius: '10px', outline: 'none',
    color: '#111827', background: '#f8fafc',
  },
  otpBoxFilled: { borderColor: '#0F766E', background: '#f0fdfa' },
  resendRow:    { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '16px', flexWrap: 'wrap' },
  resendLabel:  { fontSize: '13px', color: '#4B5563' },
  resendCooldown: { fontSize: '13px', fontWeight: '600', color: '#F59E0B' },
  resendBtn:    { background: 'none', border: 'none', color: '#F59E0B', fontSize: '13px', fontWeight: '700', cursor: 'pointer', padding: '0' },
  pwSentBox:    { padding: '40px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  pwSentIcon:   { width: '64px', height: '64px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', fontSize: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' },
  pwSentTitle:  { fontSize: '20px', fontWeight: '700', color: '#0f2444', marginBottom: '8px' },
  pwSentText:   { fontSize: '14px', color: '#374151', lineHeight: '1.6', marginBottom: '10px', maxWidth: '300px' },
  pwSentSub:    { fontSize: '13px', color: '#6B7280' },
  footer: { padding: '14px 32px 8px', borderTop: '1px solid #f1f5f9', fontSize: '12px', color: '#94a3b8', textAlign: 'center' },
  helpLink: { background: 'none', border: 'none', color: '#0F766E', fontSize: '12px', fontWeight: '600', cursor: 'pointer', padding: '0', textDecoration: 'underline' },
  poweredBy: { marginTop: '28px', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
  poweredByText: { fontSize: '13px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.4px' },
  poweredByLogo: { height: '30px', objectFit: 'contain' },
};

// ── Help Modal Styles ─────────────────────────────────────────────────────────
const ms = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 100, padding: '16px',
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: '#fff', borderRadius: '16px',
    width: '100%', maxWidth: '500px',
    maxHeight: '90dvh', overflowY: 'auto',
    boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  modalHeader: {
    padding: '24px 28px 16px', borderBottom: '1px solid #f1f5f9',
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    position: 'sticky', top: 0, background: '#fff', zIndex: 2,
  },
  modalTitle: { fontSize: '17px', fontWeight: '700', color: '#111827' },
  modalSub:   { fontSize: '13px', color: '#64748b', marginTop: '2px' },
  closeBtn: {
    background: '#f1f5f9', border: 'none', borderRadius: '50%',
    width: '32px', height: '32px', cursor: 'pointer',
    fontSize: '14px', color: '#64748b', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  modalForm: { padding: '20px 28px 28px', display: 'flex', flexDirection: 'column' },
  issueSelectorLabel: { fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '10px' },
  issueRow: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
  issueBtn: {
    flex: 1, minWidth: '140px', padding: '11px 14px',
    background: '#f8fafc', border: '2px solid #e2e8f0',
    borderRadius: '10px', cursor: 'pointer',
    fontSize: '13px', fontWeight: '600', color: '#475569',
    textAlign: 'center', transition: 'all 0.15s',
  },
  issueBtnActive: {
    background: '#f0fdfa', borderColor: '#0F766E', color: '#0F5F59',
  },
  fieldRow:  { display: 'flex', gap: '12px' },
  fieldHalf: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 },
  label: { fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '6px', marginTop: '14px', display: 'block' },
  input: {
    padding: '11px 12px', fontSize: '14px',
    border: '1.5px solid #d1d5db', borderRadius: '8px', outline: 'none', color: '#111',
    width: '100%', boxSizing: 'border-box',
  },
  textarea: {
    padding: '11px 12px', fontSize: '14px',
    border: '1.5px solid #d1d5db', borderRadius: '8px', outline: 'none',
    resize: 'vertical', color: '#111', fontFamily: 'inherit',
    width: '100%', boxSizing: 'border-box', marginTop: '0',
  },
  error: {
    background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626',
    borderRadius: '8px', padding: '8px 12px', fontSize: '13px', marginTop: '12px',
  },
  submitBtn: {
    marginTop: '18px', padding: '13px',
    background: 'linear-gradient(135deg, #122A4D, #0F766E)',
    color: '#fff', border: 'none', borderRadius: '8px',
    fontSize: '14px', fontWeight: '600', cursor: 'pointer', width: '100%',
  },
  helpdeskNote: { fontSize: '11px', color: '#94a3b8', marginTop: '10px', textAlign: 'center', lineHeight: '1.5' },
  successBox:   { padding: '40px 28px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  successIcon:  { width: '64px', height: '64px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', fontSize: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' },
  successTitle: { fontSize: '18px', fontWeight: '700', color: '#0f2444', marginBottom: '8px' },
  successText:  { fontSize: '14px', color: '#374151', lineHeight: '1.6', maxWidth: '320px' },
};
