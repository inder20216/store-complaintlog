import { useState, useEffect } from 'react';
import { sp } from '../api/sp';

// ── Single vertical bar with label ────────────────────────────────────────────
function VBar({ value, maxVal, barHeight, color }) {
  const h = maxVal > 0 ? Math.max((value / maxVal) * barHeight, value > 0 ? 4 : 0) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: `${barHeight}px` }}>
      {value > 0 && (
        <div style={{ fontSize: '10px', fontWeight: '800', color, lineHeight: 1, marginBottom: '2px' }}>{value}</div>
      )}
      <div style={{ width: '18px', height: `${h}px`, background: color, borderRadius: '4px 4px 0 0' }} />
    </div>
  );
}

// ── Vertical grouped bar chart ─────────────────────────────────────────────────
function VBarChart({ data, labelKey, barHeight = 130 }) {
  if (!data || data.length === 0) return <ChartEmpty />;
  const maxVal = Math.max(...data.map(d => +d.total || 0), 1);
  return (
    <div>
      <div style={S.chartLegend}>
        <span style={S.dot('#6366f1')} /><span style={S.legendLbl}>Total</span>
        <span style={S.dot('#ef4444')} /><span style={S.legendLbl}>Submitted</span>
        <span style={S.dot('#f59e0b')} /><span style={S.legendLbl}>Open</span>
      </div>
      <div style={{ overflowX: 'auto', paddingBottom: '4px' }}>
        <div style={{ display: 'flex', gap: '10px', minWidth: 'min-content', paddingBottom: '8px' }}>
          {data.map((d, i) => {
            const tot = +d.total    || 0;
            const sub = +d.open_cnt || 0;
            const esc = +d.ip_cnt   || 0;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '76px', maxWidth: '76px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: `${barHeight}px` }}>
                  <VBar value={tot} maxVal={maxVal} barHeight={barHeight} color='#6366f1' />
                  <VBar value={sub} maxVal={maxVal} barHeight={barHeight} color='#ef4444' />
                  <VBar value={esc} maxVal={maxVal} barHeight={barHeight} color='#f59e0b' />
                </div>
                <div style={{ borderTop: '2px solid #e2e8f0', width: '100%', marginBottom: '5px' }} />
                <div style={S.barLabel}>{d[labelKey] || 'Unknown'}</div>
                <div style={S.barTotal}>{tot}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Horizontal stacked bar (FM store list) ─────────────────────────────────────
function HBar({ label, sublabel, open = 0, inProgress = 0, closed = 0, total = 0, maxTotal = 1 }) {
  const barW = maxTotal > 0 ? Math.max((total / maxTotal) * 100, total > 0 ? 2 : 0) : 0;
  const o  = total > 0 ? (open       / total) * 100 : 0;
  const ip = total > 0 ? (inProgress / total) * 100 : 0;
  const cl = total > 0 ? (closed     / total) * 100 : 0;
  return (
    <div style={S.hbar}>
      <div style={S.hbarLabelWrap}>
        <span style={S.hbarLabel}>{label}</span>
        {sublabel && <span style={S.hbarSub}>{sublabel}</span>}
      </div>
      <div style={S.hbarTrack}>
        {total > 0 ? (
          <div style={{ width: `${barW}%`, height: '100%', display: 'flex', borderRadius: '4px', overflow: 'hidden' }}>
            {open       > 0 && <div style={{ width: `${o}%`,  background: '#ef4444', minWidth: '3px' }} />}
            {inProgress > 0 && <div style={{ width: `${ip}%`, background: '#f59e0b', minWidth: '3px' }} />}
            {closed     > 0 && <div style={{ width: `${cl}%`, background: '#10b981', minWidth: '3px' }} />}
          </div>
        ) : (
          <div style={{ width: '2px', height: '100%', background: '#e2e8f0', borderRadius: '2px' }} />
        )}
      </div>
      <span style={{ ...S.hbarCount, color: total > 0 ? '#0f2444' : '#94a3b8' }}>{total}</span>
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────────
function ChartEmpty({ msg = 'No data yet' }) {
  return (
    <div style={S.chartEmpty}>
      <div style={S.chartEmptyIcon}>📊</div>
      <div style={S.chartEmptyMsg}>{msg}</div>
      <div style={S.chartEmptySub}>Data will appear once complaints are logged</div>
    </div>
  );
}

// ── KPI row ────────────────────────────────────────────────────────────────────
function KPIRow({ open, inProgress, closed, total, loading }) {
  const v = loading ? '…' : undefined;
  const cards = [
    { label: 'Submitted', val: open,       color: '#ef4444' },
    { label: 'Open',      val: inProgress, color: '#f59e0b' },
    { label: 'Closed',    val: closed,     color: '#10b981' },
    { label: 'Total',     val: total,      color: '#6366f1' },
  ];
  return (
    <div style={S.kpiGrid}>
      {cards.map(({ label, val, color }) => (
        <div key={label} style={S.kpi}>
          <div style={S.kpiNum}>{v ?? val}</div>
          <div style={S.kpiLbl}>{label}</div>
          <div style={{ ...S.kpiBar, background: color }} />
        </div>
      ))}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function Dashboard({ session, role }) {
  const store = session.store;
  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [selType,     setSelType]     = useState(null);
  const [storeSearch, setStoreSearch] = useState('');
  const [showAll,     setShowAll]     = useState(false);
  const [showAllProd, setShowAllProd] = useState(false);

  useEffect(() => {
    setSelType(null);
    setShowAll(false);
    setShowAllProd(false);
    setStoreSearch('');
    load();
  }, [role, store?.code]);

  async function load() {
    setLoading(true);
    try {
      let params = { role };
      if (role === 'sm') {
        if (!store?.code) { setLoading(false); return; }
        params.store_code = store.code;
      } else if (role === 'fm') {
        params.email = session.email;
      }
      setData(await sp.getDashboard(params));
    } catch {
      setData({ open: 0, in_progress: 0, closed: 0, total: 0, by_product_type: [], by_product: [], by_store: [] });
    }
    setLoading(false);
  }

  const open       = data?.open        ?? 0;
  const inProgress = data?.in_progress ?? 0;
  const closed     = data?.closed      ?? 0;
  const total      = data?.total       ?? 0;

  // ── No store (SM only) ──────────────────────────────────────────────────────
  if (role === 'sm' && !store?.code) {
    return (
      <div style={S.noStore}>
        <div style={S.noStoreIcon}>🏪</div>
        <div style={S.noStoreMsg}>No store selected</div>
        <div style={S.noStoreSub}>Tap "Change Store" in the header to select your store</div>
      </div>
    );
  }

  // ── SM view ─────────────────────────────────────────────────────────────────
  if (role === 'sm') {
    const byType    = data?.by_product_type || [];
    const byProduct = data?.by_product      || [];

    const types    = [...new Set(byType.map(d => d.product_type).filter(Boolean))];
    const filtered = selType ? byProduct.filter(d => d.product_type === selType) : byProduct;
    const visible  = showAllProd ? filtered : filtered.slice(0, 15);

    return (
      <div style={S.page}>
        <KPIRow open={open} inProgress={inProgress} closed={closed} total={total} loading={loading} />

        <div style={S.section}>
          <div style={S.secHead}>
            <span style={S.secTitle}>By Product Type</span>
          </div>
          <VBarChart data={byType} labelKey="product_type" />
        </div>

        <div style={S.section}>
          <div style={S.secHead}>
            <span style={S.secTitle}>By Product</span>
            {types.length > 0 && (
              <div style={S.typePills}>
                <button onClick={() => { setSelType(null); setShowAllProd(false); }}
                  style={{ ...S.typePill, ...(selType === null ? S.typePillActive : {}) }}>All</button>
                {types.map(t => (
                  <button key={t} onClick={() => { setSelType(t === selType ? null : t); setShowAllProd(false); }}
                    style={{ ...S.typePill, ...(selType === t ? S.typePillActive : {}) }}>{t}</button>
                ))}
              </div>
            )}
          </div>
          <VBarChart data={visible} labelKey="product" />
          {!showAllProd && filtered.length > 15 && (
            <button onClick={() => setShowAllProd(true)} style={S.showMoreBtn}>
              Show {filtered.length - 15} more ▾
            </button>
          )}
          {showAllProd && filtered.length > 15 && (
            <button onClick={() => setShowAllProd(false)} style={S.showMoreBtn}>Show less ▴</button>
          )}
        </div>
      </div>
    );
  }

  // ── FM / HO view ───────────────────────────────────────────────────────────
  if (role === 'fm') {
    const byStore = data?.by_store || [];
    const q       = storeSearch.toLowerCase();
    const filtered = q
      ? byStore.filter(s => s.code?.toLowerCase().includes(q) || s.name?.toLowerCase().includes(q) || s.city?.toLowerCase().includes(q))
      : byStore;
    const visible  = showAll ? filtered : filtered.slice(0, 10);
    const maxSt    = Math.max(...filtered.map(d => +d.total), 1);

    return (
      <div style={S.page}>
        <KPIRow open={open} inProgress={inProgress} closed={closed} total={total} loading={loading} />
        <div style={S.section}>
          <div style={S.secHead}>
            <span style={S.secTitle}>Store Wise Performance</span>
            <div style={S.chartLegend}>
              <span style={S.dot('#ef4444')} /><span style={S.legendLbl}>Submitted</span>
              <span style={S.dot('#f59e0b')} /><span style={S.legendLbl}>Open</span>
              <span style={S.dot('#10b981')} /><span style={S.legendLbl}>Closed</span>
            </div>
          </div>
          <div style={S.searchWrap}>
            <input type="text" placeholder="Search store code or name…"
              value={storeSearch}
              onChange={e => { setStoreSearch(e.target.value); setShowAll(false); }}
              style={S.searchInput} />
          </div>
          {visible.length > 0 ? (
            <>
              {visible.map((d, i) => (
                <HBar key={i}
                  label={d.code}
                  sublabel={d.name + (d.city ? ` · ${d.city}` : '')}
                  open={+(d.open_cnt ?? 0)} inProgress={+(d.ip_cnt ?? 0)} closed={+(d.cl_cnt ?? 0)} total={+d.total}
                  maxTotal={maxSt}
                />
              ))}
              {!showAll && filtered.length > 10 && (
                <button onClick={() => setShowAll(true)} style={S.showMoreBtn}>Show {filtered.length - 10} more stores ▾</button>
              )}
              {showAll && filtered.length > 10 && (
                <button onClick={() => setShowAll(false)} style={S.showMoreBtn}>Show less ▴</button>
              )}
            </>
          ) : (
            byStore.length === 0
              ? <ChartEmpty msg="No stores assigned" />
              : <div style={S.noResult}>No stores match "{storeSearch}"</div>
          )}
        </div>
      </div>
    );
  }

  // ── CEO view ────────────────────────────────────────────────────────────────
  if (role === 'ceo') {
    const byType  = data?.by_product_type || [];
    const byStore = data?.by_store        || [];
    const maxSt   = Math.max(...byStore.map(d => +d.total), 1);
    const pct     = total > 0 ? Math.round((closed / total) * 100) : 0;

    return (
      <div style={S.page}>
        <div style={S.ceoSummaryBar}>
          <div style={S.ceoStat}><span style={S.ceoStatVal}>{loading ? '…' : total}</span><span style={S.ceoStatLbl}>Total</span></div>
          <div style={S.ceoStat}><span style={S.ceoStatVal}>{loading ? '…' : `${pct}%`}</span><span style={S.ceoStatLbl}>Resolution Rate</span></div>
          <div style={S.ceoStat}><span style={S.ceoStatVal}>{loading ? '…' : byStore.length}</span><span style={S.ceoStatLbl}>Active Stores</span></div>
        </div>

        <KPIRow open={open} inProgress={inProgress} closed={closed} total={total} loading={loading} />

        <div style={S.section}>
          <div style={S.secHead}><span style={S.secTitle}>By Product Type — All Stores</span></div>
          <VBarChart data={byType} labelKey="product_type" />
        </div>

        <div style={S.section}>
          <div style={S.secHead}>
            <span style={S.secTitle}>Top Stores by Volume</span>
            <div style={S.chartLegend}>
              <span style={S.dot('#ef4444')} /><span style={S.legendLbl}>Submitted</span>
              <span style={S.dot('#f59e0b')} /><span style={S.legendLbl}>Open</span>
              <span style={S.dot('#10b981')} /><span style={S.legendLbl}>Closed</span>
            </div>
          </div>
          {byStore.length > 0 ? byStore.map((d, i) => (
            <HBar key={i}
              label={d.code}
              sublabel={(d.name || '') + (d.city ? ` · ${d.city}` : '')}
              open={+(d.open_cnt ?? 0)} inProgress={+(d.ip_cnt ?? 0)} closed={+(d.cl_cnt ?? 0)} total={+d.total}
              maxTotal={maxSt}
            />
          )) : <ChartEmpty />}
        </div>
      </div>
    );
  }

  return null;
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const S = {
  page: { display: 'flex', flexDirection: 'column' },

  /* KPI */
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr 1fr',
    gap: '1px',
    background: '#e2e8f0',
    marginTop: '1px',
  },
  kpi: {
    background: '#fff',
    padding: '20px 8px 16px',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  kpiNum: { fontSize: '36px', fontWeight: '900', color: '#0f2444', lineHeight: 1 },
  kpiLbl: { fontSize: '10px', color: '#94a3b8', fontWeight: '600', marginTop: '5px', textTransform: 'uppercase', letterSpacing: '0.4px' },
  kpiBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px' },

  /* Sections */
  section: { background: '#fff', marginTop: '8px', padding: '16px 16px 12px' },
  secHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' },
  secTitle: { fontSize: '12px', fontWeight: '800', color: '#0f2444', textTransform: 'uppercase', letterSpacing: '0.6px' },

  /* Bar chart legend */
  chartLegend: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  legendLbl: { fontSize: '10px', color: '#64748b', marginRight: '4px' },

  /* Vertical bar chart labels */
  barLabel: {
    fontSize: '10px', fontWeight: '700', color: '#1e293b',
    textAlign: 'center', width: '76px',
    lineHeight: '1.3', marginTop: '2px',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    wordBreak: 'break-word',
    minHeight: '26px',
  },
  barTotal: { fontSize: '11px', fontWeight: '800', color: '#6366f1', marginTop: '1px' },

  /* HBar (FM / CEO store list) */
  hbar: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 4px',
    marginBottom: '4px',
  },
  hbarLabelWrap: { display: 'flex', flexDirection: 'column', gap: '1px', minWidth: '70px', maxWidth: '80px' },
  hbarLabel: { fontSize: '12px', fontWeight: '700', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  hbarSub:   { fontSize: '10px', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  hbarTrack: { flex: 1, height: '10px', background: '#f1f5f9', borderRadius: '5px', overflow: 'hidden' },
  hbarCount: { fontSize: '13px', fontWeight: '800', minWidth: '28px', textAlign: 'right' },

  /* Type pills */
  typePills: { display: 'flex', gap: '4px', flexWrap: 'wrap' },
  typePill: {
    padding: '3px 9px', fontSize: '11px', fontWeight: '600',
    border: '1px solid #e2e8f0', borderRadius: '20px',
    background: '#f8fafc', color: '#475569', cursor: 'pointer',
  },
  typePillActive: { background: '#0f2444', color: '#fff', border: '1px solid #0f2444' },

  /* FM search */
  searchWrap: { marginBottom: '12px' },
  searchInput: {
    width: '100%', padding: '9px 12px',
    border: '1.5px solid #e2e8f0', borderRadius: '8px',
    fontSize: '13px', color: '#1e293b', outline: 'none', boxSizing: 'border-box',
  },
  showMoreBtn: {
    width: '100%', padding: '10px', marginTop: '8px',
    background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px',
    fontSize: '12px', fontWeight: '600', color: '#475569', cursor: 'pointer',
  },
  noResult: { textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '13px' },

  /* CEO summary bar */
  ceoSummaryBar: {
    background: 'linear-gradient(135deg, #0f2444 0%, #159A8C 100%)',
    display: 'flex',
    padding: '16px 0 12px',
  },
  ceoStat: { flex: 1, textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.15)' },
  ceoStatVal: { display: 'block', fontSize: '28px', fontWeight: '900', color: '#fff', lineHeight: 1 },
  ceoStatLbl: { display: 'block', fontSize: '10px', color: 'rgba(255,255,255,0.6)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.4px' },

  /* No store */
  noStore: { margin: '48px 24px', textAlign: 'center' },
  noStoreIcon: { fontSize: '48px', marginBottom: '12px' },
  noStoreMsg: { fontSize: '16px', fontWeight: '700', color: '#374151', marginBottom: '6px' },
  noStoreSub: { fontSize: '13px', color: '#94a3b8' },

  /* Empty chart */
  chartEmpty: {
    textAlign: 'center', padding: '28px 16px',
    background: '#f8fafc', borderRadius: '10px',
    border: '1.5px dashed #e2e8f0', marginBottom: '8px',
  },
  chartEmptyIcon: { fontSize: '28px', marginBottom: '8px' },
  chartEmptyMsg:  { fontSize: '14px', fontWeight: '700', color: '#374151', marginBottom: '4px' },
  chartEmptySub:  { fontSize: '12px', color: '#94a3b8' },
};

S.dot = (color) => ({
  display: 'inline-block', width: '8px', height: '8px',
  borderRadius: '50%', background: color, flexShrink: 0,
});
