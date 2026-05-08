export default function HistoryPage({ history, onClear }) {
  const reversed = [...history].reverse();

  const downloadCSV = () => {
    if (history.length === 0) return;
    const headers = [
      'Department','Region','Education','Gender','Recruitment Channel',
      'Age','Service Years','Trainings','Rating','Avg Score','Awards',
      'Result','Probability',
    ];
    const rows = history.map((r) => {
      const e = r.employee_details || {};
      return [
        e.department, e.region, e.education,
        e.gender === 'm' ? 'Male' : 'Female',
        e.recruitment_channel, e.age, e.length_of_service,
        e.no_of_trainings, e.previous_year_rating,
        e.avg_training_score, e.awards_won,
        r.promotion_result, r.promotion_probability,
      ].map((v) => `"${v ?? ''}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'promx_predictions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Prediction History</h1>
        <p>All predictions made during this session</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">All Results</div>
            <div className="card-subtitle">{history.length} total predictions</div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {history.length > 0 && (
              <>
                <button className="btn btn-secondary btn-sm" onClick={downloadCSV}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Export CSV
                </button>
                <button className="btn btn-danger btn-sm" onClick={onClear}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                  </svg>
                  Clear History
                </button>
              </>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <h3>No prediction history</h3>
            <p>Predictions will appear here after you run them</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Department</th>
                  <th>Region</th>
                  <th>Education</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Service (yr)</th>
                  <th>Rating</th>
                  <th>Avg Score</th>
                  <th>Awards</th>
                  <th>Trainings</th>
                  <th>Channel</th>
                  <th>Result</th>
                  <th>Probability</th>
                  {reversed.some((r) => r.factor_interpretation) && <th>SHAP</th>}
                </tr>
              </thead>
              <tbody>
                {reversed.map((r, i) => {
                  const e = r.employee_details || {};
                  const promoted = r.promotion_result === 'Yes';
                  return (
                    <tr key={i}>
                      <td style={{ color: 'var(--text-dim)', fontWeight: 600 }}>
                        {history.length - i}
                      </td>
                      <td>{e.department || '—'}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{e.region || '—'}</td>
                      <td>{e.education || '—'}</td>
                      <td>{e.gender === 'm' ? 'Male' : e.gender === 'f' ? 'Female' : '—'}</td>
                      <td>{e.age ?? '—'}</td>
                      <td>{e.length_of_service ?? '—'}</td>
                      <td>{e.previous_year_rating ?? '—'}</td>
                      <td>{e.avg_training_score ?? '—'}</td>
                      <td>{e.awards_won ? 'Yes' : 'No'}</td>
                      <td>{e.no_of_trainings ?? '—'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{e.recruitment_channel || '—'}</td>
                      <td>
                        <span className={`badge ${promoted ? 'badge-success' : 'badge-danger'}`}>
                          {promoted ? '✓ Promoted' : '✗ Not Promoted'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: promoted ? 'var(--success)' : 'var(--danger)' }}>
                          {(r.promotion_probability * 100).toFixed(1)}%
                        </span>
                      </td>
                      {reversed.some((x) => x.factor_interpretation) && (
                        <td>
                          {r.factor_interpretation ? (
                            <a
                              href={r.factor_interpretation}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-ghost btn-sm"
                              style={{ fontSize: 11 }}
                            >
                              View SHAP
                            </a>
                          ) : '—'}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
