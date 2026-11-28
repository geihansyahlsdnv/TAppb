import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import BottomNav from './components/BottomNav.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DepositList from './pages/DepositList.jsx';
import DepositDetail from './pages/DepositDetail.jsx';
import DepositForm from './pages/DepositForm.jsx';
import AuditList from './pages/AuditList.jsx';
import AuditDetail from './pages/AuditDetail.jsx';
import AuditForm from './pages/AuditForm.jsx';
import Profile from './pages/Profile.jsx';
import './App.css';

export default function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const updateStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  return (
    <BrowserRouter>
      {!isOnline && <div className="offline-indicator" role="status">Mode offline</div>}
      <main className="app-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/deposits" element={<DepositList />} />
          <Route path="/deposits/new" element={<DepositForm />} />
          <Route path="/deposits/:id" element={<DepositDetail />} />
          <Route path="/audits" element={<AuditList />} />
          <Route path="/audits/new" element={<AuditForm />} />
          <Route path="/audits/:id" element={<AuditDetail />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
      <BottomNav />
    </BrowserRouter>
  );
}
