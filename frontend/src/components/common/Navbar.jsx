import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, LayoutDashboard, Search, Compass, Info, Globe, User } from 'lucide-react';
import { usePersona } from '../../contexts/PersonaContext';

const Navbar = () => {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { persona, setPersona } = usePersona();

  const navItems = [
    { name: 'navbar.dashboard', path: '/', icon: LayoutDashboard },
    { name: 'navbar.analyze', path: '/analyze', icon: Search },
    { name: 'navbar.explorer', path: '/explorer', icon: Compass },
    { name: 'navbar.about', path: '/about', icon: Info },
  ];

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-dark-900/80 backdrop-blur-md border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary-500" />
            <span className="font-bold text-xl tracking-tight text-white hidden sm:block">Quantum Patent</span>
          </div>
          
          <div className="hidden md:block">
            <div className="flex items-baseline space-x-2 rtl:space-x-reverse">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                        : 'text-slate-300 hover:bg-dark-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t(item.name)}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Persona Selector */}
            <div className="flex items-center gap-2 bg-dark-800 px-3 py-1.5 rounded-md border border-slate-700">
              <User className="w-4 h-4 text-primary-400" />
              <select 
                value={persona} 
                onChange={(e) => setPersona(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="investor">{t('navbar.investor')}</option>
                <option value="government">{t('navbar.government')}</option>
                <option value="researcher">{t('navbar.researcher')}</option>
              </select>
            </div>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors px-3 py-1.5 rounded-md hover:bg-dark-800"
            >
              <Globe className="w-4 h-4" />
              {i18n.language === 'en' ? 'عربي' : 'EN'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
