import { useState, useEffect } from 'react';
import { sp } from '../api/sp';

const STATUS_STYLE = {
  'Logged':      { bg: '#fef2f2', color: '#dc2626' },
  'Open':        { bg: '#fef2f2', color: '#dc2626' },
  'New':         { bg: '#fef2f2', color: '#dc2626' },
  'Escalated':   { bg: '#fff7ed', color: '#c2410c' },
  'Follow Up':   { bg: '#fff7ed', color: '#c2410c' },
  'In Progress': { bg: '#eff6ff', color: '#1d4ed8' },
};

function statusStyle(s) {
  return STATUS_STYLE[s] || { bg: '#f1f5f9', color: '#475569' };
}

function agingLabel(days) {
  const d = parseInt(days, 10);
  if (isNaN(d)) return '—';
  if (d === 0) return 'Today';
  if (d < 30) return `${d}d`;
  return `${Math.floor(d / 30)}m ${d % 30}d`;
}

function agingBg(days, tat) {
  const d = parseInt(days, 10);
  const t = parseInt(tat, 10) || 3;
  if (isNaN(d)) return { bg: '#f1f5f9', color: '#94a3b8' };
  if (d > t * 2) return { bg: '#fef2f2', color: '#dc2626' };
  if (d > t)     return { bg: '#fff7ed', color: '#c2410c' };
  return { bg: '#f0fdf4', color: '#16a34a' };
}

function fmt(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
}

export default function Track({ session, role }) {
  const store = session.store;
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [search,     setSearch]     = useState('');
  const [filterType, setFilterType] = useState('All');

  useEffect(() => {
    setSearch('');
    setFilterType('All');
    load();
  }, [role, store?.code]);

  async function load() {
    setLoading(true);
    try {
      const params = { role };
      if (role === 'sm') {
        if (!store?.code) { setLoading(false); return; }
        params.store_code = store.code;
      } else if (role === 'fm') {
        params.email = session.email;
      }
      const d = await sp.getComplaints(params);
      setComplaints(d.complaints || []);
    } catch {
      setComplaints([]);
    }
    setLoading(false);
  }

  if (role === 'sm' && !store?.code) {
    return (
      <div style={S.guard}>
        <div style={S.guardIcon}>🏪</div>
        <div style={S.guardTitle}>No store selected</div>
        <div style={S.guardSub}>Tap "Change Store" in the header</div>
      </div>
    );
  }

  const types = ['All', ...new Set(complaints.map(c => c.producttype).filter(Boolean))];

  const filtered = complaints.filter(c => {
    const matchType = filterType === 'All' || c.producttype === filterType;
    const q = search.toLowerCase();
    const matchQ = !q || [c.complaintno, c.productname, c.natureofproblem, c.status, c.storecode, c.storename]
      .some(f => f?.toLowerCase().includes(q));
    return matchType && matchQ;
  });

  const active    = complaints.length;
  const escalated = complaints.filter(c => c.status === 'Escalated').length;
  const overdue   = complaints.filter(c => parseInt(c.aging_days, 10) > parseInt(c.tat || 3, 10)).length;

  const showStoreCol = role !== 'sm';

  return (
    <div style={S.page}>

      {/* ── Summary strip ── */}
      <div style={S.strip}>
        {[
          { val: loading ? '…' : active,    lbl: 'Active',    color: '#fff' },
          { val: loading ? '…' : escalated, lbl: 'Escalated', color: '#fbbf24' },
          { val: loading ? '…' : overdue,   lbl: 'Overdue',   color: overdue > 0 ? '#f87171' : '#fff' },
        ].map(({ val, lbl, color }) => (
          <div key={lbl} style={S.stripItem}>
            <span style={{ ...S.stripVal, color }}>{val}</span>
            <span style={S.stripLbl}>{lbl}</span>
          </div>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div style={S.toolbar}>
        <div style={S.toolbarLeft}>
          <span style={S.toolTitle}>Open Complaints</span>
          {!loading && <span style={S.toolCount}>{filtered.length}</span>}
        </div>
        <input
          style={S.searchBox}
          type="text"
          placeholder="Search…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Type filter pills ── */}
      {types.length > 1 && (
        <div style={S.pills}>
          {types.map(t => (
            <button key={t}
              onClick={() => setFilterType(t)}
              style={{ ...S.pill, ...(filterType === t ? S.pillOn : {}) }}>
              {t}
            </button>
          ))}
        </div>
      )}

      {/* ── Table ── */}
      <div style={S.tableWrap}>
        {loading ? (
          <div style={S.loadMsg}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={S.empty}>
            <div style={S.emptyIcon}>✅</div>
            <div style={S.emptyTitle}>{complaints.length === 0 ? 'No open complaints' : 'No results'}</div>
            <div style={S.emptySub}>{complaints.length === 0 ? 'All complaints for this store are closed' : 'Try a different search or filter'}</div>
          </div>
        ) : (
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Date</th>
                <th style={S.th}>Complaint No.</th>
                {showStoreCol && <th style={S.th}>Store</th>}
                <th style={S.th}>Aging</th>
                <th style={S.th}>Product</th>
                <th style={S.th}>Nature</th>
                <th style={{ ...S.th, textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => {
                const ss  = statusStyle(c.status);
                const ab  = agingBg(c.aging_days, c.tat);
                const odd = i % 2 === 1;
                return (
                  <tr key={c.id} style={{ background: odd ? '#f8fafc' : '#fff' }}>
                    <td style={S.td}>
                      <span style={S.dateText}>{fmt(c.created)}</span>
                    </td>
                    <td style={S.td}>
                      <span style={S.complaintNo}>{c.complaintno || `#${c.id}`}</span>
                    </td>
                    {showStoreCol && (
                      <td style={S.td}>
                        <div style={S.storeCode}>{c.storecode}</div>
                        <div style={S.storeName}>{c.storename}</div>
                      </td>
                    )}
                    <td style={S.td}>
                      <span style={{ ...S.agingBadge, background: ab.bg, color: ab.color }}>
                        {agingLabel(c.aging_days)}
                      </span>
                    </td>
                    <td style={S.td}>
                      <div style={S.productName}>{c.productname || '—'}</div>
                      {c.vendorname && <div style={S.vendorName}>{c.vendorname}</div>}
                    </td>
                    <td style={S.td}>
                      <div style={S.natureTxt}>{c.natureofproblem || '—'}</div>
                      {c.typeofcomplaint && <div style={S.typeTxt}>{c.typeofcomplaint}</div>}
                    </td>
                    <td style={{ ...S.td, textAlign: 'right' }}>
                      <span style={{ ...S.statusBadge, background: ss.bg, color: ss.color }}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const S = {
  page: { display: 'flex', flexDirection: 'column', minHeight: '60vh' },

  strip: {
    display: 'flex',
    background: 'linear-gradient(135deg, #0f2444 0%, #159A8C 100%)',
    padding: '14px 0 10px',
  },
  stripItem: { flex: 1, textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.12)' },
  stripVal:  { display: 'block', fontSize: '28px', fontWeight: '900', lineHeight: 1 },
  stripLbl:  { display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.55)', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' },

  toolbar: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '12px 16px', background: '#fff', borderBottom: '1px solid #f1f5f9',
  },
  toolbarLeft: { display: 'flex', alignItems: 'center', gap: '8px', flex: 1 },
  toolTitle:   { fontSize: '15px', fontWeight: '800', color: '#0f2444', whiteSpace: 'nowrap' },
  toolCount:   {
    fontSize: '11px', fontWeight: '800', color: '#6366f1',
    background: '#eff6ff', padding: '2px 8px', borderRadius: '20px',
  },
  searchBox: {
    padding: '8px 12px', border: '1.5px solid #e5e7eb', borderRadius: '8px',
    fontSize: '13px', color: '#374151', outline: 'none', width: '200px',
  },

  pills: {
    display: 'flex', gap: '6px', flexWrap: 'wrap',
    padding: '8px 16px', background: '#fff', borderBottom: '1px solid #f1f5f9',
    overflowX: 'auto',
  },
  pill: {
    padding: '4px 12px', fontSize: '12px', fontWeight: '600',
    border: '1.5px solid #e5e7eb', borderRadius: '20px',
    background: '#fff', color: '#6b7280', cursor: 'pointer', flexShrink: 0,
  },
  pillOn: { background: '#0f2444', color: '#fff', border: '1.5px solid #0f2444' },

  tableWrap: { overflowX: 'auto', flex: 1 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },

  th: {
    padding: '10px 14px', textAlign: 'left',
    fontSize: '11px', fontWeight: '800', color: '#94a3b8',
    textTransform: 'uppercase', letterSpacing: '0.6px',
    background: '#f8fafc', borderBottom: '2px solid #e5e7eb',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 14px', borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle',
  },

  dateText:    { fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap' },
  complaintNo: { fontSize: '13px', fontWeight: '800', color: '#4f46e5', letterSpacing: '0.3px' },

  storeCode: { fontSize: '13px', fontWeight: '800', color: '#0f2444' },
  storeName: { fontSize: '11px', color: '#94a3b8', marginTop: '1px' },

  agingBadge: {
    display: 'inline-block', padding: '3px 9px', borderRadius: '20px',
    fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap',
  },

  productName: { fontSize: '13px', fontWeight: '700', color: '#1e293b' },
  vendorName:  { fontSize: '11px', color: '#94a3b8', marginTop: '1px' },

  natureTxt: { fontSize: '13px', color: '#374151' },
  typeTxt:   { fontSize: '11px', color: '#94a3b8', marginTop: '1px' },

  statusBadge: {
    display: 'inline-block', padding: '4px 10px', borderRadius: '20px',
    fontSize: '12px', fontWeight: '700', whiteSpace: 'nowrap',
  },

  loadMsg: { textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '14px' },
  empty:     { textAlign: 'center', padding: '56px 24px' },
  emptyIcon: { fontSize: '44px', marginBottom: '12px' },
  emptyTitle:{ fontSize: '15px', fontWeight: '700', color: '#374151', marginBottom: '6px' },
  emptySub:  { fontSize: '13px', color: '#94a3b8' },

  guard:     { margin: '48px 24px', textAlign: 'center' },
  guardIcon: { fontSize: '44px', marginBottom: '12px' },
  guardTitle:{ fontSize: '16px', fontWeight: '700', color: '#374151', marginBottom: '6px' },
  guardSub:  { fontSize: '13px', color: '#94a3b8' },
};
