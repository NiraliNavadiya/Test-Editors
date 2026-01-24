import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import YooptaPage from './yoopta/YooptaPage';
import BlockNotePage from './blocknote/BlockNotePage';

function Navigation() {
  const location = useLocation();

  const getTabClass = (path: string) => {
    const isActive = location.pathname === path;
    return `px-4 py-2 rounded-md transition-all font-medium ${isActive ? 'bg-primary text-white' : 'text-text-dim hover:bg-white/10 hover:text-text-main'
      }`;
  };

  return (
    <nav className="flex gap-4">
      <Link to="/yuupta" className={getTabClass('/yuupta')}>
        Yoopta Editor
      </Link>
      <Link to="/blocknote" className={getTabClass('/blocknote')}>
        BlockNote Editor
      </Link>
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-bg-deep text-text-main">
        <header className="px-8 py-4 bg-white/[0.03] border-b border-white/10 flex justify-between items-center">
          <h1 className="m-0 text-xl font-semibold text-primary">Editor Testing Lab</h1>
          <Navigation />
        </header>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/yuupta" replace />} />
            <Route path="/yuupta" element={<YooptaPage />} />
            <Route path="/blocknote" element={<BlockNotePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
