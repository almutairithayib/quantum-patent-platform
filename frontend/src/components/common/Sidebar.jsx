import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Network, Search, BarChart3, Briefcase, Settings, HelpCircle } from 'lucide-react';
import clsx from 'clsx'; // Assuming we have it or I will install it. Actually, I can just use template literals.

export default function Sidebar() {
  const { t } = useTranslation();

  const menuItems = [
    { name: t('nav.dashboard', 'Dashboard'), path: '/', icon: LayoutDashboard },
    { name: t('nav.clustering', 'Clustering'), path: '/explorer', icon: Network },
    { name: t('nav.patentSearch', 'Patent Search'), path: '/analyze', icon: Search },
    { name: t('nav.analytics', 'Analytics'), path: '/analytics', icon: BarChart3 },
    { name: t('nav.portfolio', 'Portfolio'), path: '/portfolio', icon: Briefcase },
  ];

  const bottomItems = [
    { name: t('nav.settings', 'Settings'), path: '/settings', icon: Settings },
    { name: t('nav.support', 'Support'), path: '/support', icon: HelpCircle },
  ];

  const navLinkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
      isActive
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-dark-800 dark:hover:text-gray-100'
    }`;

  return (
    <aside className="w-64 h-screen bg-white dark:bg-dark-900 border-e border-gray-100 dark:border-dark-800 flex flex-col fixed top-0 start-0 z-20">
      {/* Logo Area */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0">
          <Network size={20} />
        </div>
        <div className="leading-tight">
          <h1 className="font-bold text-lg text-gray-900 dark:text-white">Quanta IP</h1>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Innovation Hub</p>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-4 space-y-1 mt-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.path} to={item.path} className={navLinkClasses}>
              <Icon size={18} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Navigation */}
      <div className="p-4 space-y-1 border-t border-gray-100 dark:border-dark-800">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.path} to={item.path} className={navLinkClasses}>
              <Icon size={18} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}
