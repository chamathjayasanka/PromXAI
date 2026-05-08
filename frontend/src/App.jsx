import { useState } from 'react';
import './index.css';

import Sidebar           from './components/Sidebar.jsx';
import TopBar            from './components/TopBar.jsx';
import OverviewPage      from './pages/OverviewPage.jsx';
import SinglePredictPage from './pages/SinglePredictPage.jsx';
import BulkPredictPage   from './pages/BulkPredictPage.jsx';
import HistoryPage       from './pages/HistoryPage.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigate = (page) => {
    setActivePage(page);
    setDrawerOpen(false); // close drawer on navigation
  };

  // Global prediction history stored in state (session-scoped)
  const [history, setHistory] = useState([]);

  const addToHistory = (result) => {
    setHistory((prev) => [...prev, result]);
  };

  const addManyToHistory = (results) => {
    setHistory((prev) => [...prev, ...results]);
  };

  const clearHistory = () => setHistory([]);

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            history={history}
            onNavigate={navigate}
          />
        );
      case 'single':
        return (
          <SinglePredictPage
            onSaveResult={addToHistory}
          />
        );
      case 'bulk':
        return (
          <BulkPredictPage
            onSaveResults={addManyToHistory}
          />
        );
      case 'history':
        return (
          <HistoryPage
            history={history}
            onClear={clearHistory}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="main-area">
        <TopBar activePage={activePage} onMenuToggle={() => setDrawerOpen((o) => !o)} />
        <main className="page-content">
          {renderPage()}
        </main>
      </div>

      {/* Bottom navigation — visible on mobile only */}
      <nav className="bottom-nav">
        {[
          { id: 'overview', label: 'Overview', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          )},
          { id: 'single', label: 'Single', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          )},
          { id: 'bulk', label: 'Bulk', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          )},
          { id: 'history', label: 'History', icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          )},
        ].map((item) => (
          <button
            key={item.id}
            className={`bottom-nav-item${activePage === item.id ? ' active' : ''}`}
            onClick={() => navigate(item.id)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
