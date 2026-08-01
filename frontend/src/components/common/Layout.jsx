import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout() {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-dark-950 font-sans text-gray-900 dark:text-gray-100 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ms-64 overflow-hidden relative">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-8 relative">
          {/* Outlet is where the nested routes will render */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
