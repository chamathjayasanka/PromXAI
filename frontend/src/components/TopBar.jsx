import { useEffect, useState } from 'react';
import { checkApiHealth } from '../api/predict.js';

const PAGE_TITLES = {
  overview: { title: 'Overview',           subtitle: 'Model performance and prediction summary' },
  single:   { title: 'Single Prediction',  subtitle: 'Predict promotion for one employee' },
  bulk:     { title: 'Bulk Prediction',     subtitle: 'Predict promotions for a batch of employees' },
  history:  { title: 'Prediction History', subtitle: 'All previous prediction results' },
};

export default function TopBar({ activePage, onMenuToggle }) {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    checkApiHealth().then((ok) => setStatus(ok ? 'online' : 'offline'));
    const interval = setInterval(
      () => checkApiHealth().then((ok) => setStatus(ok ? 'online' : 'offline')),
      30000
    );
    return () => clearInterval(interval);
  }, []);

  const { title, subtitle } = PAGE_TITLES[activePage] || PAGE_TITLES.overview;

  return (
    <header className="topbar">
      {/* Hamburger — visible only on mobile */}
      <button className="topbar-hamburger" onClick={onMenuToggle} aria-label="Open menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6"  x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      <div className="topbar-left">
        <h2>{title}</h2>
        <p className="topbar-subtitle">{subtitle}</p>
      </div>

      <div className="topbar-right">
        <div className="api-status">
          <span className={`api-status-dot ${status}`} />
          <span className="api-status-label">
            {status === 'checking' ? 'Connecting…' : status === 'online' ? 'API Online' : 'API Offline'}
          </span>
        </div>
      </div>
    </header>
  );
}
