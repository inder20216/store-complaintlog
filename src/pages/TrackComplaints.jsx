export default function TrackComplaints({ session, role }) {
  return (
    <div>
      <div style={S.pageTitle}>Track Complaints</div>
      <div style={S.pageSubtitle}>
        {role === 'sm'
          ? 'All complaints logged by your store.'
          : 'All complaints across your stores.'}
      </div>

      {/* Filters row */}
      <div style={S.filters}>
        <select style={S.select} defaultValue="">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="inprogress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
        {role === 'fm' && (
          <select style={S.select} defaultValue="">
            <option value="">All Stores</option>
          </select>
        )}
        <input type="date" style={S.select} />
      </div>

      {/* Empty state */}
      <div style={S.empty}>
        <div style={S.emptyIcon}>📭</div>
        <div style={S.emptyTitle}>No complaints yet</div>
        <div style={S.emptyText}>Once complaints are logged, they will appear here with their current status and updates.</div>
      </div>
    </div>
  );
}

const S = {
  pageTitle:    { fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '6px' },
  pageSubtitle: { fontSize: '13px', color: '#6b7280', marginBottom: '20px', lineHeight: 1.6 },
  filters: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  select: {
    flex: 1,
    minWidth: '120px',
    padding: '9px 12px',
    fontSize: '13px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '8px',
    background: '#fff',
    color: '#374151',
    outline: 'none',
  },
  empty: {
    textAlign: 'center',
    padding: '48px 24px',
    background: '#fff',
    borderRadius: '14px',
    border: '1.5px dashed #e2e8f0',
  },
  emptyIcon:  { fontSize: '48px', marginBottom: '16px' },
  emptyTitle: { fontSize: '17px', fontWeight: '700', color: '#374151', marginBottom: '8px' },
  emptyText:  { fontSize: '13px', color: '#6b7280', lineHeight: 1.7, maxWidth: '300px', margin: '0 auto' },
};
