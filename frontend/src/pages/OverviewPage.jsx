// OverviewPage — reads stats from sessionStorage set by other pages
export default function OverviewPage({ onNavigate, history }) {
  const total    = history.length;
  const promoted = history.filter((r) => r.promotion_result === 'Yes').length;
  const rate     = total > 0 ? ((promoted / total) * 100).toFixed(1) : '—';
  const avgProb  = total > 0
    ? ((history.reduce((s, r) => s + r.promotion_probability, 0) / total) * 100).toFixed(1)
    : '—';

  const recent = [...history].reverse().slice(0, 8);

  const deptCount = history.reduce((acc, r) => {
    const d = r.employee_details?.department || 'Unknown';
    acc[d] = (acc[d] || 0) + 1;
    return acc;
  }, {});

  const topDepts = Object.entries(deptCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Summary of all predictions run in this session</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-value">{total}</div>
              <div className="stat-card-label">Total Predictions</div>
            </div>
            <div className="stat-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-value" style={{ color: 'var(--success)' }}>{promoted}</div>
              <div className="stat-card-label">Predicted Promoted</div>
            </div>
            <div className="stat-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-value">{rate}{rate !== '—' ? '%' : ''}</div>
              <div className="stat-card-label">Promotion Rate</div>
            </div>
            <div className="stat-icon purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
                <line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div>
              <div className="stat-card-value">{avgProb}{avgProb !== '—' ? '%' : ''}</div>
              <div className="stat-card-label">Avg. Probability</div>
            </div>
            <div className="stat-icon orange">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recent predictions */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Predictions</div>
              <div className="card-subtitle">Last {recent.length} results</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('history')}>
              View all
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <h3>No predictions yet</h3>
              <p>Run your first prediction to see results here</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Age</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>Probability</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r, i) => (
                    <tr key={i}>
                      <td>{r.employee_details?.department || '—'}</td>
                      <td>{r.employee_details?.age || '—'}</td>
                      <td>{r.employee_details?.avg_training_score || '—'}</td>
                      <td>
                        <span className={`badge ${r.promotion_result === 'Yes' ? 'badge-success' : 'badge-danger'}`}>
                          {r.promotion_result === 'Yes' ? '✓ Promoted' : '✗ Not Promoted'}
                        </span>
                      </td>
                      <td style={{ color: r.promotion_probability >= 0.5 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                        {(r.promotion_probability * 100).toFixed(0)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Department breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Predictions by Department</div>
              <div className="card-subtitle">Distribution across departments</div>
            </div>
          </div>

          {topDepts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/>
                </svg>
              </div>
              <h3>No data yet</h3>
              <p>Make predictions to see department breakdown</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {topDepts.map(([dept, count]) => {
                const pct = total > 0 ? (count / total) * 100 : 0;
                return (
                  <div key={dept}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: 'var(--text)' }}>{dept}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--surface-2)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.5s' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header">
          <div className="card-title">Quick Actions</div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-primary" onClick={() => onNavigate('single')}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            New Single Prediction
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate('bulk')}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
              <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
              <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
            Bulk Prediction
          </button>
          {history.length > 0 && (
            <button className="btn btn-ghost" onClick={() => onNavigate('history')}>
              View All History ({history.length})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
