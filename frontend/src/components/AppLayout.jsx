import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="ws-app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="ws-main">
        <Topbar onToggleSidebar={() => setSidebarOpen((v) => !v)} />
        <main className="ws-content">
          <Outlet />
        </main>
        <footer className="text-center text-muted small py-3 border-top bg-white">
          © {new Date().getFullYear()} WorkSphere HR — Smart HR. Better Workplaces.
        </footer>
      </div>
    </div>
  );
}
