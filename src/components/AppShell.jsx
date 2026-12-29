import { useState, useEffect } from 'react';
import vmmLogo from '../assets/vmm-logo.png';
import { sp } from '../api/sp';

const NAV = [
  { id: 'dashboard', label: 'Dashboard',       icon: HomeIcon },
  { id: 'log',       label: 'Log Complaint',    icon: PlusIcon },
  { id: 'track',     label: 'Track Complaints', icon: ListIcon },
];

export default function AppShell({ session, page, role, onNavigate, onRoleChange, onSignOut, onStoreChange, children }) {
  const [drawerOpen,    setDrawerOpen]    = useState(false);
  const [storeModal,    setStoreModal]    = useState(false);
  const [stores,        setStores]        = useState([]);
  const [storeSearch,   setStoreSearch]   = useState('');
  const [loadingStores, setLoadingStores] = useState(false);

  const store     = session.store;
  const storeCode = store?.code || '—';
  const storeName = store?.name || '';

  async function openStoreModal() {
    setDrawerOpen(false);
    setStoreModal(true);
    if (stores.length === 0) {
      setLoadingStores(true);
      try { const d = await sp.getStores(); setStores(d.stores || []); } catch {}
      setLoadingStores(false);
    }
  }

  function closeStoreModal() { setStoreModal(false); setStoreSearch(''); }

  const filtered = stores.filter(s => {
    if (!storeSearch) return true;
    const q = storeSearch.toLowerCase();
    return (s.code?.toLowerCase().includes(q) || s.name?.toLowerCase().includes(q) || s.city?.toLowerCase().includes(q));
  });

  return (
    <div style={S.root}>

      {/* ── Header ──────────────────────────────────────────────── */}
      <header style={S.header}>
        <button onClick={() => setDrawerOpen(true)} style={S.hamburger} aria-label="Open menu">
          <HamburgerIcon />
        </button>
        <img src={vmmLogo} alt="Vishal Mega Mart" style={S.logo} />
        <div style={S.headerRight}>
          <div style={S.rolePill}>
            <button onClick={() => onRoleChange('sm')}  style={{ ...S.roleBtn, ...(role === 'sm'  ? S.roleBtnActive : {}) }}>SM</button>
            <button onClick={() => onRoleChange('fm')}  style={{ ...S.roleBtn, ...(role === 'fm'  ? S.roleBtnActive : {}) }}>FM/HO</button>
            <button onClick={() => onRoleChange('ceo')} style={{ ...S.roleBtn, ...(role === 'ceo' ? S.roleBtnActive : {}) }}>CEO</button>
          </div>
          <button onClick={onSignOut} style={S.signOutBtn} title="Sign out"><SignOutIcon /></button>
        </div>
      </header>

      {/* ── Store bar ───────────────────────────────────────────── */}
      <div style={S.storebar}>
        <div style={S.storebarLeft}>
          <span style={S.storeCode}>{storeCode}</span>
          {storeName
            ? <span style={S.storeName}> · {storeName}</span>
            : <span style={S.storeName}>{session.email}</span>}
        </div>
        <button onClick={openStoreModal} style={S.changeStoreBtn}>Change Store</button>
      </div>

      {/* ── Drawer overlay ──────────────────────────────────────── */}
      {drawerOpen && (
        <div style={S.overlay} onClick={() => setDrawerOpen(false)}>
          <nav style={S.drawer} onClick={e => e.stopPropagation()}>

            <div style={S.drawerHead}>
              <img src={vmmLogo} alt="VMM" style={S.drawerLogo} />
              <button onClick={() => setDrawerOpen(false)} style={S.drawerClose}>✕</button>
            </div>

            <div style={S.drawerSection}>
              {NAV.filter(n => !((role === 'fm' || role === 'ceo') && n.id === 'log')).map(n => {
                const Icon = n.icon;
                const active = page === n.id;
                return (
                  <button key={n.id} onClick={() => { onNavigate(n.id); setDrawerOpen(false); }}
                    style={{ ...S.navItem, ...(active ? S.navItemActive : {}) }}>
                    <Icon color={active ? '#fff' : '#94a3b8'} />
                    <span style={{ ...S.navItemLabel, color: active ? '#fff' : '#cbd5e1' }}>{n.label}</span>
                    {active && <div style={S.navItemDot} />}
                  </button>
                );
              })}
            </div>

            <div style={S.drawerDivider} />

            <div style={S.drawerStoreChip}>
              <div style={S.drawerStoreInfo}>
                <span style={S.drawerStoreCode}>{storeCode}</span>
                <span style={S.drawerStoreName}>{storeName || session.email}</span>
              </div>
              <button onClick={openStoreModal} style={S.drawerChangeBtn}>Change</button>
            </div>

            <div style={S.drawerFooter}>
              <span style={S.drawerFooterText}>Powered by</span>
              <img src="https://raw.githubusercontent.com/inder20216/openmind-assets/main/logo.png"
                alt="OpenMind" style={S.drawerFooterLogo} />
            </div>
          </nav>
        </div>
      )}

      {/* ── Store Selector Modal ─────────────────────────────────── */}
      {storeModal && (
        <div style={S.modalOverlay} onClick={closeStoreModal}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={S.modalHeader}>
              <span style={S.modalTitle}>Select Store</span>
              <button onClick={closeStoreModal} style={S.modalClose}>✕</button>
            </div>
            <div style={S.modalSearchWrap}>
              <input
                type="text"
                placeholder="Search by code, name, or city…"
                value={storeSearch}
                onChange={e => setStoreSearch(e.target.value)}
                style={S.searchInput}
                autoFocus
              />
            </div>
            <div style={S.storeList}>
              {loadingStores && <div style={S.storeMsg}>Loading stores…</div>}
              {!loadingStores && filtered.length === 0 && stores.length > 0 && (
                <div style={S.storeMsg}>No stores match "{storeSearch}"</div>
              )}
              {!loadingStores && stores.length === 0 && (
                <div style={S.storeMsg}>Could not load stores</div>
              )}
              {filtered.map(s => (
                <button key={s.id}
                  onClick={() => { onStoreChange(s); closeStoreModal(); }}
                  style={{ ...S.storeItem, ...(s.id === store?.id ? S.storeItemActive : {}) }}>
                  <span style={S.storeItemCode}>{s.code}</span>
                  <span style={S.storeItemName}>{s.name}</span>
                  <span style={S.storeItemCity}>{s.city}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Main content ─────────────────────────────────────────── */}
      <main style={S.main}>{children}</main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={S.footer}>
        <span style={S.footerText}>Powered by</span>
        <img src="https://raw.githubusercontent.com/inder20216/openmind-assets/main/logo.png"
          alt="OpenMind" style={S.footerLogo} />
      </footer>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
  root: {
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    background: '#f1f5f9',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },

  /* Header */
  header: {
    background: 'linear-gradient(135deg, #0f2444 0%, #159A8C 100%)',
    padding: '0 16px',
    height: '56px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
    position: 'sticky',
    top: 0,
    zIndex: 200,
  },
  hamburger: {
    background: 'rgba(255,255,255,0.12)',
    border: 'none',
    borderRadius: '8px',
    width: '36px', height: '36px',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff',
    flexShrink: 0,
  },
  logo: {
    height: '42px',
    objectFit: 'contain',
    filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))',
    marginLeft: '12px',
    marginRight: 'auto',
  },
  headerRight: {
    display: 'flex', alignItems: 'center', gap: '10px',
  },
  rolePill: {
    display: 'flex',
    background: 'rgba(255,255,255,0.12)',
    borderRadius: '20px',
    padding: '3px',
    gap: '2px',
  },
  roleBtn: {
    padding: '4px 10px',
    border: 'none', borderRadius: '16px',
    background: 'transparent',
    color: 'rgba(255,255,255,0.7)',
    fontSize: '12px', fontWeight: '600',
    cursor: 'pointer',
    letterSpacing: '0.3px',
  },
  roleBtnActive: { background: '#fff', color: '#0f2444' },
  signOutBtn: {
    background: 'rgba(255,255,255,0.12)',
    border: 'none', borderRadius: '8px',
    width: '34px', height: '34px',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff',
  },

  /* Store bar */
  storebar: {
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    padding: '8px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: '56px',
    zIndex: 190,
  },
  storebarLeft: { display: 'flex', alignItems: 'baseline', gap: '0', flexWrap: 'wrap', minWidth: 0 },
  storeCode: { fontSize: '13px', fontWeight: '700', color: '#0f2444' },
  storeName: { fontSize: '12px', color: '#64748b', fontWeight: '400', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '220px' },
  changeStoreBtn: {
    background: '#f1f5f9',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#0f2444',
    cursor: 'pointer',
    flexShrink: 0,
    marginLeft: '8px',
  },

  /* Drawer overlay */
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.55)',
    zIndex: 300,
    display: 'flex',
    alignItems: 'stretch',
  },
  drawer: {
    width: '280px',
    background: '#0f2444',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '4px 0 24px rgba(0,0,0,0.4)',
    animation: 'slideIn 0.22s ease-out',
  },
  drawerHead: {
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  drawerLogo: { height: '30px', objectFit: 'contain', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.3))' },
  drawerClose: {
    background: 'rgba(255,255,255,0.1)',
    border: 'none', borderRadius: '6px',
    width: '30px', height: '30px',
    color: 'rgba(255,255,255,0.7)',
    cursor: 'pointer', fontSize: '14px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  drawerSection: { padding: '16px 12px', flex: 1 },
  navItem: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 14px',
    marginBottom: '4px',
    background: 'transparent',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    textAlign: 'left',
    position: 'relative',
  },
  navItemActive: { background: 'rgba(21,154,140,0.4)', },
  navItemLabel: { fontSize: '14px', fontWeight: '600' },
  navItemDot: {
    position: 'absolute',
    left: 0, top: '50%',
    transform: 'translateY(-50%)',
    width: '3px', height: '20px',
    borderRadius: '0 3px 3px 0',
    background: '#159A8C',
  },
  drawerDivider: { height: '1px', background: 'rgba(255,255,255,0.08)', margin: '0 16px' },
  drawerStoreChip: {
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  drawerStoreInfo: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
  drawerStoreCode: { fontSize: '14px', fontWeight: '700', color: '#fff' },
  drawerStoreName: { fontSize: '11px', color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' },
  drawerChangeBtn: {
    background: 'rgba(21,154,140,0.25)',
    border: '1px solid rgba(21,154,140,0.5)',
    borderRadius: '6px',
    padding: '5px 10px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#5eead4',
    cursor: 'pointer',
    flexShrink: 0,
  },
  drawerFooter: {
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  drawerFooterText: { fontSize: '10px', color: 'rgba(255,255,255,0.3)' },
  drawerFooterLogo: { height: '16px', objectFit: 'contain', opacity: 0.3 },

  /* Store Modal */
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    zIndex: 400,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  modal: {
    background: '#fff',
    width: '100%',
    maxWidth: '480px',
    borderRadius: '20px 20px 0 0',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '18px 20px 12px',
    borderBottom: '1px solid #f1f5f9',
  },
  modalTitle: { fontSize: '16px', fontWeight: '700', color: '#0f2444' },
  modalClose: {
    background: '#f1f5f9',
    border: 'none', borderRadius: '50%',
    width: '30px', height: '30px',
    cursor: 'pointer', fontSize: '14px',
    color: '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  modalSearchWrap: { padding: '10px 16px', borderBottom: '1px solid #f1f5f9' },
  searchInput: {
    width: '100%',
    padding: '10px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    color: '#1e293b',
    outline: 'none',
    boxSizing: 'border-box',
  },
  storeList: {
    overflowY: 'auto',
    flex: 1,
    padding: '8px 8px',
  },
  storeMsg: { textAlign: 'center', padding: '32px', color: '#94a3b8', fontSize: '13px' },
  storeItem: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '11px 12px',
    marginBottom: '2px',
    background: 'none',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    textAlign: 'left',
  },
  storeItemActive: { background: '#eff6ff' },
  storeItemCode: { fontSize: '13px', fontWeight: '800', color: '#0f2444', minWidth: '48px' },
  storeItemName: { fontSize: '13px', color: '#374151', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  storeItemCity: { fontSize: '11px', color: '#94a3b8', flexShrink: 0 },

  /* Main & footer */
  main: { flex: 1 },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '10px',
    background: '#f1f5f9',
    borderTop: '1px solid #e2e8f0',
  },
  footerText: { fontSize: '11px', color: '#94a3b8' },
  footerLogo: { height: '18px', objectFit: 'contain', opacity: 0.5 },
};

// ── Icons ──────────────────────────────────────────────────────────────────────
function HamburgerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </svg>
  );
}
function HomeIcon({ color = '#94a3b8' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={color}>
      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </svg>
  );
}
function PlusIcon({ color = '#94a3b8' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={color}>
      <path d="M19 13H13v6h-2v-6H5v-2h6V5h2v6h6v2z" />
    </svg>
  );
}
function ListIcon({ color = '#94a3b8' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={color}>
      <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
    </svg>
  );
}
function SignOutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
    </svg>
  );
}
