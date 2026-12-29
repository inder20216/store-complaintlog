import { useState, useEffect } from 'react';
import { sp } from '../api/sp';

const CATEGORY_FIELDS = {
  'Air Conditioner': [
    { key: 'ac_count',   label: 'No. of ACs not working', type: 'number',   required: true },
    { key: 'ac_type',    label: 'Type of AC',              type: 'select',   options: ['Split', 'Duct', 'Cassette'] },
    { key: 'make',       label: 'Make / Brand',            type: 'text',     required: true },
    { key: 'tonnage',    label: 'Tonnage',                 type: 'text' },
    { key: 'serial_nos', label: 'Serial no. of each A/C', type: 'textarea' },
    { key: 'location',   label: 'Location (GF-1, FF-2…)', type: 'text' },
  ],
  'Air Curtain': [
    { key: 'make',      label: 'Company / Brand', type: 'text', required: true },
    { key: 'serial_no', label: 'Serial no.',       type: 'text' },
  ],
  'CCTV': [
    { key: 'total_cameras',    label: 'Total cameras installed', type: 'number', required: true },
    { key: 'working_cameras',  label: 'Working cameras',         type: 'number' },
    { key: 'faulty_cameras',   label: 'Faulty cameras',          type: 'number' },
    { key: 'faulty_locations', label: 'Faulty camera locations', type: 'textarea' },
  ],
  'Genset': [
    { key: 'make',          label: 'Company / Make',    type: 'text', required: true },
    { key: 'kva',           label: 'KVA',               type: 'text' },
    { key: 'engine_serial', label: 'Engine serial no.', type: 'text' },
    { key: 'model_no',      label: 'Model no.',         type: 'text' },
    { key: 'install_date',  label: 'Installation date', type: 'date' },
  ],
  'Servo / UPS': [
    { key: 'serial_no',   label: 'Serial no.',        type: 'text', required: true },
    { key: 'make',        label: 'Company name',      type: 'text' },
    { key: 'kva',         label: 'KVA',               type: 'text' },
    { key: 'install_date',label: 'Installation date', type: 'date' },
  ],
  'Lift': [
    { key: 'lift_id',   label: 'Lift ID',    type: 'text',   required: true },
    { key: 'lift_type', label: 'Lift type',  type: 'select', options: ['Passenger Lift', 'Service Lift'] },
  ],
  'Electrical': [
    { key: 'make',         label: 'Company name',      type: 'text' },
    { key: 'watt',         label: 'Watt',              type: 'text' },
    { key: 'quantity',     label: 'Quantity',          type: 'number' },
    { key: 'install_date', label: 'Installation date', type: 'date' },
  ],
  'Fire & Safety': [
    { key: 'make',     label: 'Make / Brand', type: 'text' },
    { key: 'quantity', label: 'Quantity',     type: 'number' },
  ],
  'Security':    [{ key: 'quantity', label: 'No. of units', type: 'number' }],
  'Plumbing':    [{ key: 'quantity', label: 'Quantity',     type: 'number' }],
  'Civil':       [{ key: 'quantity', label: 'Qty damaged',  type: 'number' }],
  'Housekeeping':[{ key: 'make',     label: 'Make / Model', type: 'text'   }],
  'AV Equipment':[{ key: 'make', label: 'Company name', type: 'text' }, { key: 'quantity', label: 'Quantity', type: 'number' }],
  'Escalator':   [{ key: 'make', label: 'Make / Brand', type: 'text' }, { key: 'unit_id', label: 'Escalator ID', type: 'text' }],
};

const PRODUCT_NAME_FIELDS = {
  'Genset Battery':            [{ key: 'battery_count', label: 'No. of batteries', type: 'number' }, { key: 'ampere', label: 'Ampere (AH)', type: 'text' }, { key: 'volt', label: 'Volt', type: 'text' }],
  'Weighing Scale':            [{ key: 'serial_no', label: 'Serial no.', type: 'text' }, { key: 'model_no', label: 'Model no.', type: 'text' }, { key: 'weight_kg', label: 'Weight (Kg)', type: 'text' }],
  'Shampoo Dispenser Machine': [{ key: 'make', label: 'Make', type: 'text' }, { key: 'model_no', label: 'Model no.', type: 'text' }],
  'Pest Control':              [{ key: 'last_service', label: 'Last rodent service', type: 'date' }, { key: 'dc_stock_date', label: 'DC stock arrival', type: 'date' }],
};

function getExtraFields(product) {
  if (!product) return [];
  return PRODUCT_NAME_FIELDS[product.name] || CATEGORY_FIELDS[product.category] || [];
}

function Divider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '24px 0 16px' }}>
      <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
      <span style={{ fontSize: '10px', fontWeight: '800', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
    </div>
  );
}

function Input({ type = 'text', value, onChange, placeholder, style }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder || ''}
      style={{ ...S.input, ...style }}
    />
  );
}

function FieldInput({ field, value, onChange }) {
  if (field.type === 'select') return (
    <select value={value || ''} onChange={e => onChange(e.target.value)} style={S.input}>
      <option value=''>Select…</option>
      {field.options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
  if (field.type === 'textarea') return (
    <textarea value={value || ''} onChange={e => onChange(e.target.value)}
      style={{ ...S.input, minHeight: '64px', resize: 'vertical' }} />
  );
  return <input type={field.type || 'text'} value={value || ''}
    onChange={e => onChange(e.target.value)} style={S.input} />;
}

export default function LogComplaint({ session, role, onNavigate }) {
  const store = session.store;

  const [products, setProducts] = useState([]);
  const [natures,  setNatures]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const [name,    setName]    = useState('');
  const [contact, setContact] = useState('');

  const [query,    setQuery]    = useState('');
  const [product,  setProduct]  = useState(null);
  const [showList, setShowList] = useState(false);

  const [warranty, setWarranty] = useState('');
  const [extra,    setExtra]    = useState({});

  const [nature,  setNature]  = useState(null);
  const [remarks, setRemarks] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [pd, nd] = await Promise.all([sp.getProducts(), sp.getNatures()]);
        setProducts(pd.products || []);
        setNatures(nd.natures  || []);
      } catch { setError('Could not load form data. Please refresh.'); }
      setLoading(false);
    })();
  }, []);

  if (role === 'fm') return (
    <div style={S.guard}>
      <div style={S.guardIcon}>🔒</div>
      <div style={S.guardTitle}>Not available for FM / HO</div>
      <div style={S.guardSub}>Complaints are logged by store managers.</div>
    </div>
  );

  if (!store?.code) return (
    <div style={S.guard}>
      <div style={S.guardIcon}>🏪</div>
      <div style={S.guardTitle}>No store selected</div>
      <div style={S.guardSub}>Tap "Change Store" in the header first.</div>
    </div>
  );

  if (loading) return <div style={S.loadMsg}>Loading…</div>;

  if (submitted) return (
    <div style={S.successWrap}>
      <div style={S.successBurst}>✓</div>
      <div style={S.successHead}>Complaint Logged</div>
      <div style={S.successNo}>{submitted.complaintno}</div>
      <div style={S.successNote}>Save this number. Our team will follow up with the vendor.</div>
      <button style={S.successPrimary} onClick={() => {
        setSubmitted(null);
        setName(''); setContact(''); setQuery(''); setProduct(null);
        setWarranty(''); setExtra({}); setNature(null); setRemarks(''); setError('');
      }}>Log Another Complaint</button>
      <button style={S.successSecondary} onClick={() => onNavigate('track')}>View All Complaints</button>
    </div>
  );

  const filtered = query.trim()
    ? products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    : products;

  const extraFields = getExtraFields(product);
  const setExt = (k, v) => setExtra(p => ({ ...p, [k]: v }));

  function validate() {
    if (!name.trim())    return 'Please enter your name.';
    if (!contact.trim()) return 'Please enter your contact number.';
    if (!product)        return 'Please select a product.';
    for (const f of extraFields)
      if (f.required && !extra[f.key]?.toString().trim()) return `Required: ${f.label}`;
    if (!nature) return 'Please select a nature of problem.';
    return null;
  }

  async function submit(e) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await sp.logComplaint({
        store_code: store.code,
        complainer_name: name.trim(),
        complainer_contact: contact.trim(),
        product_id: product.id,
        product_name: product.name,
        product_type: product.category || product.name,
        under_warranty: warranty === 'yes',
        nature_of_problem: nature.name,
        type_of_complaint: nature.type || '',
        tat: nature.tat_days || 0,
        remarks: remarks.trim(),
        extra_fields: extra,
      });
      setSubmitted(res);
    } catch (ex) {
      setError(ex.message || 'Submission failed. Please try again.');
    }
    setSubmitting(false);
  }

  return (
    <div style={S.outer}>
      <div style={S.page}>
      {/* Sub-header */}
      <div style={S.subHeader}>
        <div style={S.subTitle}>Log a Complaint</div>
        <div style={S.subStore}>{store.name || store.code} &nbsp;·&nbsp; {store.code}</div>
      </div>

      <form onSubmit={submit} style={S.form}>
        {error && <div style={S.errBanner}>⚠ {error}</div>}

        {/* ── Complainant ── */}
        <Divider label="Complainant" />
        <div style={S.grid2}>
          <div>
            <div style={S.lbl}>Name <span style={S.req}>*</span></div>
            <Input value={name} onChange={setName} placeholder="Your name" />
          </div>
          <div>
            <div style={S.lbl}>Contact No. <span style={S.req}>*</span></div>
            <Input type="tel" value={contact} onChange={setContact} placeholder="Mobile number" />
          </div>
        </div>

        {/* ── Product ── */}
        <Divider label="Product" />
        <div style={S.lbl}>Search & select <span style={S.req}>*</span></div>
        <div style={{ position: 'relative' }}>
          <input
            style={{ ...S.input, paddingLeft: '36px' }}
            type="text"
            placeholder="Type product name…"
            value={query}
            onFocus={() => setShowList(true)}
            onBlur={() => setTimeout(() => setShowList(false), 160)}
            onChange={e => { setQuery(e.target.value); setProduct(null); setExtra({}); setNature(null); setShowList(true); }}
          />
          <span style={S.searchIcon}>⌕</span>
          {showList && filtered.length > 0 && (
            <div style={S.dropdown}>
              {filtered.slice(0, 25).map(p => (
                <div key={p.id} style={S.ddItem}
                  onMouseDown={() => { setProduct(p); setQuery(p.name); setShowList(false); setExtra({}); setNature(null); }}>
                  <span style={S.ddName}>{p.name}</span>
                  {p.category && <span style={S.ddCat}>{p.category}</span>}
                </div>
              ))}
              {filtered.length > 25 && (
                <div style={S.ddMore}>+{filtered.length - 25} more — keep typing to narrow</div>
              )}
            </div>
          )}
          {showList && query && filtered.length === 0 && (
            <div style={S.dropdown}>
              <div style={S.ddEmpty}>No matching products</div>
            </div>
          )}
        </div>

        {product && (
          <div style={S.productChip}>
            <span style={S.chipDot} />
            <span style={S.chipName}>{product.name}</span>
            {product.category && <span style={S.chipCat}>{product.category}</span>}
            <button type="button" style={S.chipX}
              onClick={() => { setProduct(null); setQuery(''); setExtra({}); setNature(null); }}>×</button>
          </div>
        )}

        {/* ── Product Details ── */}
        {product && (
          <>
            <Divider label="Product Details" />
            <div style={S.lbl}>Under warranty?</div>
            <div style={S.toggleRow}>
              {['yes', 'no'].map(v => (
                <button key={v} type="button"
                  style={{ ...S.toggleBtn, ...(warranty === v ? S.toggleBtnOn : {}) }}
                  onClick={() => setWarranty(v)}>
                  {v === 'yes' ? 'Yes' : 'No'}
                </button>
              ))}
            </div>

            {extraFields.length > 0 && (
              <div style={{ ...S.grid2, marginTop: '14px' }}>
                {extraFields.map(f => (
                  <div key={f.key} style={{ gridColumn: f.type === 'textarea' ? '1 / -1' : 'auto' }}>
                    <div style={S.lbl}>{f.label} {f.required && <span style={S.req}>*</span>}</div>
                    <FieldInput field={f} value={extra[f.key] || ''} onChange={v => setExt(f.key, v)} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Nature of Problem ── */}
        {product && (
          <>
            <Divider label="Nature of Problem" />
            <div style={S.lbl}>Nature <span style={S.req}>*</span></div>
            <select style={S.input} value={nature?.id || ''}
              onChange={e => setNature(natures.find(n => n.id === parseInt(e.target.value)) || null)}>
              <option value=''>Select…</option>
              {natures.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
            </select>
            {nature && (
              <div style={S.infoRow}>
                {nature.type     && <span style={S.infoChip}>Type · {nature.type}</span>}
                {nature.tat_days && <span style={S.infoChipGreen}>TAT · {nature.tat_days} days</span>}
              </div>
            )}
          </>
        )}

        {/* ── Remarks ── */}
        <Divider label="Remarks" />
        <textarea
          style={{ ...S.input, minHeight: '76px', resize: 'vertical' }}
          placeholder="Any additional observations or context (optional)…"
          value={remarks}
          onChange={e => setRemarks(e.target.value)}
        />

        {/* Submit */}
        <div style={S.submitRow}>
          <button
            type="submit"
            disabled={submitting}
            style={{ ...S.submitBtn, ...(submitting ? { opacity: 0.6, cursor: 'not-allowed' } : {}) }}>
            {submitting ? 'Submitting…' : 'Submit Complaint →'}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}

const S = {
  outer: {
    background: '#f1f5f9',
    minHeight: '100%',
    padding: '20px 16px 40px',
    display: 'flex',
    justifyContent: 'center',
  },
  page: {
    width: '100%',
    maxWidth: '660px',
    background: '#fff',
    borderRadius: '16px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
    overflow: 'hidden',
  },

  subHeader: {
    padding: '18px 24px 14px',
    borderBottom: '1px solid #f1f5f9',
  },
  subTitle: { fontSize: '17px', fontWeight: '800', color: '#0f2444' },
  subStore: { fontSize: '12px', color: '#94a3b8', marginTop: '2px' },

  form: { padding: '0 24px 8px' },

  errBanner: {
    marginTop: '12px',
    padding: '11px 14px',
    background: '#fef2f2', border: '1px solid #fecaca',
    borderRadius: '8px', fontSize: '13px', color: '#dc2626', fontWeight: '600',
  },

  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },

  lbl: { fontSize: '12px', fontWeight: '700', color: '#6b7280', marginBottom: '5px', letterSpacing: '0.2px' },
  req: { color: '#ef4444' },

  input: {
    display: 'block', width: '100%', padding: '11px 13px',
    border: '1.5px solid #e5e7eb', borderRadius: '8px',
    fontSize: '14px', color: '#111827', background: '#fafafa',
    outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  },

  searchIcon: {
    position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
    fontSize: '18px', color: '#9ca3af', pointerEvents: 'none', lineHeight: 1,
  },

  dropdown: {
    position: 'absolute', zIndex: 100, background: '#fff', width: '100%',
    border: '1.5px solid #e5e7eb', borderRadius: '10px', marginTop: '4px',
    maxHeight: '220px', overflowY: 'auto',
    boxShadow: '0 12px 32px rgba(0,0,0,0.12)',
  },
  ddItem: {
    padding: '10px 14px', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '8px',
    borderBottom: '1px solid #f9fafb',
  },
  ddName:  { fontSize: '14px', color: '#111827', fontWeight: '500', flex: 1 },
  ddCat:   { fontSize: '11px', color: '#9ca3af', fontWeight: '600', flexShrink: 0 },
  ddMore:  { padding: '8px 14px', fontSize: '12px', color: '#9ca3af', fontStyle: 'italic', textAlign: 'center' },
  ddEmpty: { padding: '14px', fontSize: '13px', color: '#9ca3af', textAlign: 'center' },

  productChip: {
    display: 'flex', alignItems: 'center', gap: '8px',
    marginTop: '10px', padding: '10px 14px',
    background: '#f0fdf4', border: '1.5px solid #bbf7d0',
    borderRadius: '8px',
  },
  chipDot:  { width: 8, height: 8, borderRadius: '50%', background: '#16a34a', flexShrink: 0 },
  chipName: { fontSize: '14px', fontWeight: '700', color: '#14532d', flex: 1 },
  chipCat:  { fontSize: '12px', color: '#4ade80', fontWeight: '500' },
  chipX:    {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: '18px', color: '#86efac', lineHeight: 1, padding: '0 2px',
  },

  toggleRow: { display: 'flex', gap: '8px', marginTop: '6px' },
  toggleBtn: {
    padding: '8px 22px', border: '1.5px solid #e5e7eb', borderRadius: '8px',
    fontSize: '13px', fontWeight: '600', color: '#6b7280', cursor: 'pointer',
    background: '#fff',
  },
  toggleBtnOn: {
    background: '#0f2444', color: '#fff', border: '1.5px solid #0f2444',
  },

  infoRow:       { display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' },
  infoChip:      { fontSize: '12px', fontWeight: '600', color: '#1e40af', background: '#eff6ff', padding: '4px 10px', borderRadius: '20px', border: '1px solid #bfdbfe' },
  infoChipGreen: { fontSize: '12px', fontWeight: '600', color: '#166534', background: '#f0fdf4', padding: '4px 10px', borderRadius: '20px', border: '1px solid #bbf7d0' },

  submitRow: {
    padding: '20px 0 24px',
    borderTop: '1px solid #f1f5f9',
    marginTop: '8px',
  },
  submitBtn: {
    display: 'block', width: '100%', padding: '14px',
    background: 'linear-gradient(135deg, #0f2444 0%, #159A8C 100%)',
    color: '#fff', border: 'none', borderRadius: '10px',
    fontSize: '15px', fontWeight: '800', cursor: 'pointer', letterSpacing: '0.3px',
  },

  successWrap: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '56px 24px 32px', textAlign: 'center',
  },
  successBurst: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#fff', fontSize: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: '20px', boxShadow: '0 8px 24px rgba(22,163,74,0.3)',
  },
  successHead: { fontSize: '20px', fontWeight: '800', color: '#111827', marginBottom: '10px' },
  successNo: {
    fontSize: '32px', fontWeight: '900', color: '#0f2444', letterSpacing: '2px',
    fontFamily: 'monospace', background: '#f1f5f9', padding: '12px 24px',
    borderRadius: '12px', marginBottom: '12px',
  },
  successNote:    { fontSize: '13px', color: '#6b7280', marginBottom: '28px', lineHeight: 1.6 },
  successPrimary: {
    display: 'block', width: '100%', padding: '14px',
    background: 'linear-gradient(135deg, #0f2444 0%, #159A8C 100%)',
    color: '#fff', border: 'none', borderRadius: '12px',
    fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px',
  },
  successSecondary: {
    display: 'block', width: '100%', padding: '13px',
    background: '#fff', color: '#0f2444',
    border: '2px solid #0f2444', borderRadius: '12px',
    fontSize: '14px', fontWeight: '700', cursor: 'pointer',
  },

  guard:     { textAlign: 'center', padding: '64px 24px' },
  guardIcon: { fontSize: '48px', marginBottom: '16px' },
  guardTitle:{ fontSize: '17px', fontWeight: '700', color: '#374151', marginBottom: '8px' },
  guardSub:  { fontSize: '13px', color: '#6b7280', lineHeight: 1.7 },

  loadMsg: { textAlign: 'center', padding: '48px', color: '#94a3b8', fontSize: '14px' },
};
