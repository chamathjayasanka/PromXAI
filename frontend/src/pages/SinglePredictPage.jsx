import { useState } from 'react';
import { predictSingle } from '../api/predict.js';

const DEPARTMENTS = [
  'Sales & Marketing', 'Operations', 'Technology', 'Analytics',
  'Finance', 'HR', 'Procurement', 'Legal', 'R&D',
];

const REGIONS = Array.from({ length: 34 }, (_, i) => `region_${i + 1}`);

const EMPTY_FORM = {
  department: '', region: '', education: '', gender: '',
  recruitment_channel: '', no_of_trainings: '', age: '',
  previous_year_rating: '', length_of_service: '', awards_won: '',
  avg_training_score: '',
};

function ShapTabs({ interpretation }) {
  const [active, setActive] = useState('raw');


  const isLegacy = typeof interpretation === 'string';

  const tabs = isLegacy
    ? [{ key: 'raw', label: 'Feature Importance', url: interpretation }]
    : [
      { key: 'raw', label: 'Raw Features (11)', url: interpretation.raw_features },
      { key: 'dnn', label: 'DNN Features (64)', url: interpretation.dnn_features },
      { key: 'combined', label: 'Combined Features (75)', url: interpretation.combined_features },
    ];

  const current = tabs.find((t) => t.key === active) ?? tabs[0];

  return (
    <div>
      {/* Tab bar — only shown when there are multiple tabs */}
      {tabs.length > 1 && (
        <div style={{
          display: 'flex', gap: 6, marginBottom: 14,
          borderBottom: '1px solid var(--border)', paddingBottom: 0,
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActive(tab.key)}
              style={{
                padding: '7px 14px',
                fontSize: 12.5,
                fontWeight: active === tab.key ? 600 : 400,
                color: active === tab.key ? 'var(--primary)' : 'var(--text-muted)',
                background: 'none',
                border: 'none',
                borderBottom: active === tab.key
                  ? '2px solid var(--primary)'
                  : '2px solid transparent',
                cursor: 'pointer',
                marginBottom: -1,
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Description per tab */}
      {tabs.length > 1 && (
        <p style={{ fontSize: 11.5, color: 'var(--text-dim)', marginBottom: 12 }}>
          {{
            raw: 'How the 11 original employee attributes influenced this prediction.',
            dnn: 'Patterns the neural network extracted — abstract but powerful signals.',
            combined: 'The full hybrid view: raw + DNN features working together.',
          }[active]}
        </p>
      )}

      {/* Image */}
      {current?.url ? (
        <img
          src={current.url}
          alt={`SHAP — ${current.label}`}
          className="shap-image"
          style={{ width: '100%', borderRadius: 8 }}
        />
      ) : (
        <div style={{
          padding: '32px 0', textAlign: 'center',
          color: 'var(--text-dim)', fontSize: 13,
        }}>
          No chart available for this view.
        </div>
      )}
    </div>
  );
}

export default function SinglePredictPage({ onSaveResult }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const isValid = () => {
    return Object.values(form).every((v) => v !== '' && v !== null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid()) { setError('Please fill in all fields before predicting.'); return; }
    setLoading(true); setResult(null); setError('');
    try {
      const data = await predictSingle(form);
      setResult(data);
      onSaveResult(data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => { setForm(EMPTY_FORM); setResult(null); setError(''); };

  const promoted = result?.promotion_result === 'Yes';
  const prob = result ? (result.promotion_probability * 100).toFixed(1) : null;

  return (
    <div>
      <div className="page-header">
        <h1>Single Employee Prediction</h1>
        <p>Enter employee details to predict promotion likelihood</p>
      </div>

      <div
        className={`single-predict-grid${result ? ' has-result' : ''}`}
        style={{ display: 'grid', gap: 20, alignItems: 'start' }}
      >
        {/* Form */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Employee Details</div>
              <div className="card-subtitle">All fields are required</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleReset}>Clear</button>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Department */}
              <div className="form-group">
                <label className="form-label">Department</label>
                <select name="department" className="form-select" value={form.department} onChange={handleChange}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* Region */}
              <div className="form-group">
                <label className="form-label">Region</label>
                <select name="region" className="form-select" value={form.region} onChange={handleChange}>
                  <option value="">Select region</option>
                  {REGIONS.map((r) => <option key={r} value={r}>{r.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
                </select>
              </div>

              {/* Education */}
              <div className="form-group">
                <label className="form-label">Education</label>
                <select name="education" className="form-select" value={form.education} onChange={handleChange}>
                  <option value="">Select education</option>
                  <option value="Bachelor's">Bachelor's</option>
                  <option value="Master's & above">Master's &amp; above</option>
                  <option value="Below Secondary">Below Secondary</option>
                </select>
              </div>

              {/* Gender */}
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select name="gender" className="form-select" value={form.gender} onChange={handleChange}>
                  <option value="">Select gender</option>
                  <option value="m">Male</option>
                  <option value="f">Female</option>
                </select>
              </div>

              {/* Recruitment Channel */}
              <div className="form-group">
                <label className="form-label">Recruitment Channel</label>
                <select name="recruitment_channel" className="form-select" value={form.recruitment_channel} onChange={handleChange}>
                  <option value="">Select channel</option>
                  <option value="sourcing">Sourcing</option>
                  <option value="referred">Referred</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Age */}
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number" name="age" className="form-input"
                  placeholder="e.g. 32" min="18" max="65"
                  value={form.age} onChange={handleChange}
                />
              </div>

              {/* Length of Service */}
              <div className="form-group">
                <label className="form-label">Length of Service (years)</label>
                <input
                  type="number" name="length_of_service" className="form-input"
                  placeholder="e.g. 5" min="0" max="40"
                  value={form.length_of_service} onChange={handleChange}
                />
              </div>

              {/* No. of Trainings */}
              <div className="form-group">
                <label className="form-label">Number of Trainings</label>
                <input
                  type="number" name="no_of_trainings" className="form-input"
                  placeholder="e.g. 3" min="1" max="10"
                  value={form.no_of_trainings} onChange={handleChange}
                />
              </div>

              {/* Previous Year Rating */}
              <div className="form-group">
                <label className="form-label">Previous Year Rating (1–5)</label>
                <input
                  type="number" name="previous_year_rating" className="form-input"
                  placeholder="e.g. 4" min="1" max="5" step="0.5"
                  value={form.previous_year_rating} onChange={handleChange}
                />
              </div>

              {/* Avg Training Score */}
              <div className="form-group">
                <label className="form-label">Avg Training Score (0–100)</label>
                <input
                  type="number" name="avg_training_score" className="form-input"
                  placeholder="e.g. 75" min="0" max="100"
                  value={form.avg_training_score} onChange={handleChange}
                />
              </div>

              {/* Awards Won */}
              <div className="form-group">
                <label className="form-label">Awards Won</label>
                <select name="awards_won" className="form-select" value={form.awards_won} onChange={handleChange}>
                  <option value="">Select</option>
                  <option value="0">No (0)</option>
                  <option value="1">Yes (1)</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ flex: 1 }}>
                {loading ? (
                  <><span className="spinner" /> Predicting…</>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    Predict Promotion
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Result Panel */}
        {result && (
          <div>
            <div className={`result-banner ${promoted ? 'promoted' : 'not-promoted'}`}>
              <div className="result-banner-icon">
                {promoted ? '🏆' : '📋'}
              </div>
              <div className="result-banner-text">
                <h2>{promoted ? 'Promotion Recommended' : 'Not Recommended'}</h2>
                <p>
                  {promoted
                    ? 'This employee is a strong candidate for promotion.'
                    : 'This employee does not meet the promotion threshold.'}
                </p>
              </div>
            </div>

            {/* Probability */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-title" style={{ marginBottom: 14 }}>Promotion Probability</div>
              <div className="probability-display">
                <span className="probability-pct" style={{ color: promoted ? 'var(--success)' : 'var(--danger)' }}>
                  {prob}%
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ height: 10, background: 'var(--surface-2)', borderRadius: 5, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${prob}%`,
                      background: promoted ? 'var(--success)' : 'var(--danger)',
                      borderRadius: 5, transition: 'width 0.8s ease',
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>0%</span>
                    <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Threshold: 50%</span>
                    <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>100%</span>
                  </div>
                </div>
              </div>
            </div>

            
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-title" style={{ marginBottom: 14 }}>Employee Summary</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
                {[
                  ['Department', result.employee_details?.department],
                  ['Region', result.employee_details?.region],
                  ['Education', result.employee_details?.education],
                  ['Gender', result.employee_details?.gender === 'm' ? 'Male' : 'Female'],
                  ['Age', result.employee_details?.age],
                  ['Service Years', result.employee_details?.length_of_service],
                  ['Rating', result.employee_details?.previous_year_rating],
                  ['Avg Score', result.employee_details?.avg_training_score],
                  ['Trainings', result.employee_details?.no_of_trainings],
                  ['Awards', result.employee_details?.awards_won ? 'Yes' : 'No'],
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{label}</span>
                    <span style={{ fontWeight: 500, fontSize: 13 }}>{val ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* SHAP explanation */}
            {/* SHAP explanation — replaces the old single-image block */}
            {result.factor_interpretation && (
              <div className="card">
                <div className="card-title" style={{ marginBottom: 6 }}>
                  AI Explanation (SHAP)
                  <span style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 400, marginLeft: 8 }}>
                    Feature importance for this prediction
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                  Three views of what drove this prediction — from raw inputs, to DNN-learned patterns, to the full combined signal.
                </p>

                <ShapTabs interpretation={result.factor_interpretation} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
