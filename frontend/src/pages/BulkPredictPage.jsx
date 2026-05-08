import { useState } from 'react';
import { predictBulk } from '../api/predict.js';

const DEPARTMENTS = [
  'Sales & Marketing','Operations','Technology','Analytics',
  'Finance','HR','Procurement','Legal','R&D',
];
const REGIONS = Array.from({ length: 34 }, (_, i) => `region_${i + 1}`);

const EMPTY_ROW = {
  department: '', region: '', education: '', gender: '',
  recruitment_channel: '', no_of_trainings: '', age: '',
  previous_year_rating: '', length_of_service: '', awards_won: '',
  avg_training_score: '',
};

let rowIdCounter = 1;
const newRow = () => ({ ...EMPTY_ROW, _id: rowIdCounter++ });

/* ── Small inline modal for adding/editing an employee ── */
function EmployeeModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_ROW);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = () => {
    const missing = Object.entries(form)
      .filter(([k, v]) => k !== '_id' && !v)
      .map(([k]) => k);
    if (missing.length > 0) { setError(`Missing: ${missing.join(', ')}`); return; }
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{initial?._id ? 'Edit Employee' : 'Add Employee'}</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{error}</div>}
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Department</label>
              <select name="department" className="form-select" value={form.department} onChange={handleChange}>
                <option value="">Select</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Region</label>
              <select name="region" className="form-select" value={form.region} onChange={handleChange}>
                <option value="">Select</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Education</label>
              <select name="education" className="form-select" value={form.education} onChange={handleChange}>
                <option value="">Select</option>
                <option value="Bachelor's">Bachelor's</option>
                <option value="Master's & above">Master's &amp; above</option>
                <option value="Below Secondary">Below Secondary</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select name="gender" className="form-select" value={form.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option value="m">Male</option>
                <option value="f">Female</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Recruitment Channel</label>
              <select name="recruitment_channel" className="form-select" value={form.recruitment_channel} onChange={handleChange}>
                <option value="">Select</option>
                <option value="sourcing">Sourcing</option>
                <option value="referred">Referred</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Age</label>
              <input type="number" name="age" className="form-input" placeholder="e.g. 30" min="18" max="65" value={form.age} onChange={handleChange}/>
            </div>

            <div className="form-group">
              <label className="form-label">Length of Service (yrs)</label>
              <input type="number" name="length_of_service" className="form-input" placeholder="e.g. 5" min="0" max="40" value={form.length_of_service} onChange={handleChange}/>
            </div>

            <div className="form-group">
              <label className="form-label">No. of Trainings</label>
              <input type="number" name="no_of_trainings" className="form-input" placeholder="e.g. 2" min="1" max="10" value={form.no_of_trainings} onChange={handleChange}/>
            </div>

            <div className="form-group">
              <label className="form-label">Previous Year Rating (1–5)</label>
              <input type="number" name="previous_year_rating" className="form-input" placeholder="e.g. 4" min="1" max="5" step="0.5" value={form.previous_year_rating} onChange={handleChange}/>
            </div>

            <div className="form-group">
              <label className="form-label">Avg Training Score</label>
              <input type="number" name="avg_training_score" className="form-input" placeholder="e.g. 75" min="0" max="100" value={form.avg_training_score} onChange={handleChange}/>
            </div>

            <div className="form-group">
              <label className="form-label">Awards Won</label>
              <select name="awards_won" className="form-select" value={form.awards_won} onChange={handleChange}>
                <option value="">Select</option>
                <option value="0">No (0)</option>
                <option value="1">Yes (1)</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            {initial?._id ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Bulk Page ── */
export default function BulkPredictPage({ onSaveResults }) {
  const [employees, setEmployees]   = useState([]);
  const [results, setResults]       = useState({});     // keyed by _id
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [modal, setModal]           = useState(null);   // null | 'add' | { row }
  const [selected, setSelected]     = useState(new Set());

  const openAdd  = ()    => setModal('add');
  const openEdit = (row) => setModal(row);
  const closeModal = ()  => setModal(null);

  const handleSaveRow = (row) => {
    if (row._id && employees.find((e) => e._id === row._id)) {
      setEmployees(employees.map((e) => e._id === row._id ? row : e));
    } else {
      setEmployees([...employees, { ...row, _id: rowIdCounter++ }]);
    }
    closeModal();
  };

  const handleDelete = (id) => {
    setEmployees(employees.filter((e) => e._id !== id));
    setSelected((s) => { const n = new Set(s); n.delete(id); return n; });
    setResults((r) => { const n = { ...r }; delete n[id]; return n; });
  };

  const handleDeleteSelected = () => {
    setEmployees(employees.filter((e) => !selected.has(e._id)));
    setResults((r) => {
      const n = { ...r };
      selected.forEach((id) => delete n[id]);
      return n;
    });
    setSelected(new Set());
  };

  const toggleSelect = (id) => {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleAll = () => {
    if (selected.size === employees.length) setSelected(new Set());
    else setSelected(new Set(employees.map((e) => e._id)));
  };

  const toPredict = selected.size > 0
    ? employees.filter((e) => selected.has(e._id))
    : employees;

  const handlePredict = async () => {
    if (toPredict.length === 0) { setError('No employees to predict.'); return; }
    setLoading(true); setError('');
    try {
      const data = await predictBulk(toPredict);
      const map = {};
      toPredict.forEach((emp, i) => { map[emp._id] = data[i]; });
      const newResults = { ...results, ...map };
      setResults(newResults);
      // Save all completed results to global history
      onSaveResults(Object.values(newResults));
    } catch (err) {
      setError(err?.response?.data?.detail || 'Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = () => { setEmployees([]); setResults({}); setSelected(new Set()); };

  const promotedCount = Object.values(results).filter((r) => r?.promotion_result === 'Yes').length;
  const predictedCount = Object.keys(results).length;

  return (
    <div>
      <div className="page-header">
        <h1>Bulk Prediction</h1>
        <p>Add multiple employees and predict their promotions in one click</p>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={openAdd}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            Add Employee
          </button>

          <button
            className="btn btn-success"
            onClick={handlePredict}
            disabled={loading || employees.length === 0}
          >
            {loading ? (
              <><span className="spinner" style={{ borderTopColor: '#fff' }} /> Predicting…</>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                Predict {selected.size > 0 ? `Selected (${selected.size})` : `All (${employees.length})`}
              </>
            )}
          </button>

          {selected.size > 0 && (
            <button className="btn btn-danger btn-sm" onClick={handleDeleteSelected}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>
              </svg>
              Delete Selected ({selected.size})
            </button>
          )}

          {employees.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={handleClearAll} style={{ marginLeft: 'auto' }}>
              Clear All
            </button>
          )}

          {/* Summary badges */}
          {employees.length > 0 && (
            <div style={{ display: 'flex', gap: 8, marginLeft: selected.size > 0 ? 0 : 'auto' }}>
              <span className="badge badge-neutral">{employees.length} employees</span>
              {predictedCount > 0 && (
                <>
                  <span className="badge badge-success">
                    {promotedCount} promoted
                  </span>
                  <span className="badge badge-danger">
                    {predictedCount - promotedCount} not promoted
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{flexShrink:0}}>
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          {error}
        </div>
      )}

      {/* Table */}
      <div className="card">
        {employees.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <line x1="19" y1="8" x2="19" y2="14"/>
                <line x1="22" y1="11" x2="16" y2="11"/>
              </svg>
            </div>
            <h3>No employees added yet</h3>
            <p>Click "Add Employee" to start building your prediction batch</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selected.size === employees.length && employees.length > 0}
                      onChange={toggleAll}
                      style={{ cursor: 'pointer' }}
                    />
                  </th>
                  <th>#</th>
                  <th>Department</th>
                  <th>Region</th>
                  <th>Education</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Service (yr)</th>
                  <th>Trainings</th>
                  <th>Rating</th>
                  <th>Avg Score</th>
                  <th>Awards</th>
                  <th>Channel</th>
                  <th>Result</th>
                  <th>Probability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, idx) => {
                  const r = results[emp._id];
                  const promoted = r?.promotion_result === 'Yes';
                  return (
                    <tr key={emp._id} style={selected.has(emp._id) ? { background: 'var(--accent-dim)' } : {}}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.has(emp._id)}
                          onChange={() => toggleSelect(emp._id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ color: 'var(--text-dim)', fontWeight: 600 }}>{idx + 1}</td>
                      <td>{emp.department}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{emp.region}</td>
                      <td>{emp.education}</td>
                      <td>{emp.gender === 'm' ? 'Male' : 'Female'}</td>
                      <td>{emp.age}</td>
                      <td>{emp.length_of_service}</td>
                      <td>{emp.no_of_trainings}</td>
                      <td>{emp.previous_year_rating}</td>
                      <td>{emp.avg_training_score}</td>
                      <td>{emp.awards_won == '1' ? 'Yes' : 'No'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{emp.recruitment_channel}</td>
                      <td>
                        {r ? (
                          <span className={`badge ${promoted ? 'badge-success' : 'badge-danger'}`}>
                            {promoted ? '✓ Promoted' : '✗ Not Promoted'}
                          </span>
                        ) : (
                          <span className="badge badge-neutral">Pending</span>
                        )}
                      </td>
                      <td>
                        {r ? (
                          <span style={{ fontWeight: 700, color: promoted ? 'var(--success)' : 'var(--danger)' }}>
                            {(r.promotion_probability * 100).toFixed(1)}%
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => openEdit(emp)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                          </button>
                          <button className="btn btn-danger btn-icon btn-sm" title="Delete" onClick={() => handleDelete(emp._id)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <EmployeeModal
          initial={modal === 'add' ? null : modal}
          onSave={handleSaveRow}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
