import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import YooptaPage from './yoopta/YooptaPage';
import BlockNotePage from './blocknote/BlockNotePage';

function Navigation() {
  const location = useLocation();

  return (
    <nav className="tabs-nav">
      <Link
        to="/yuupta"
        className={`tab-link ${location.pathname === '/yuupta' ? 'active' : ''}`}
      >
        Yoopta Editor
      </Link>
      <Link
        to="/blocknote"
        className={`tab-link ${location.pathname === '/blocknote' ? 'active' : ''}`}
      >
        BlockNote Editor
      </Link>
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <header className="app-header">
          <h1>Editor Testing Lab</h1>
          <Navigation />
        </header>

        <Routes>
          <Route path="/" element={<Navigate to="/yuupta" replace />} />
          <Route path="/yuupta" element={<YooptaPage />} />
          <Route path="/blocknote" element={<BlockNotePage />} />
        </Routes>
      </div>
    </Router>
  );
}
