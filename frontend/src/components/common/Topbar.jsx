import { useTranslation } from 'react-i18next';
import { Search, Bell, Languages } from 'lucide-react';
import { usePersona } from '../../contexts/PersonaContext';

export default function Topbar() {
  const { t, i18n } = useTranslation();
  const { persona, setPersona } = usePersona();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="h-20 bg-gray-50/50 dark:bg-dark-950/50 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10">
      
      {/* Search Bar */}
      <div className="flex-1 max-w-2xl">
        <div className="relative group">
          <div className="absolute inset-y-0 start-0 flex items-center ps-4 pointer-events-none">
            <Search className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type="text"
            className="w-full bg-white dark:bg-dark-900 border border-gray-200 dark:border-dark-800 text-gray-900 dark:text-white text-sm rounded-full focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block ps-10 p-3 transition-all outline-none"
            placeholder={t('nav.search', 'Search patents, clusters, or analysis...')}
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 ms-4">
        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className="p-2 text-gray-500 hover:bg-white dark:hover:bg-dark-800 rounded-full transition-colors flex items-center justify-center border border-transparent hover:border-gray-200 dark:hover:border-dark-700"
          title="Toggle Language"
        >
          <Languages className="w-5 h-5" />
        </button>

        {/* Persona Selector (For Demo/Testing) */}
        <select
          value={persona}
          onChange={(e) => setPersona(e.target.value)}
          className="bg-white dark:bg-dark-900 border border-gray-200 dark:border-dark-800 text-gray-700 dark:text-gray-200 text-sm rounded-full focus:ring-blue-500 focus:border-blue-500 block p-2 px-4 cursor-pointer outline-none"
        >
          <option value="researcher">{t('personas.researcher', 'Researcher')}</option>
          <option value="investor">{t('personas.investor', 'Investor')}</option>
          <option value="government">{t('personas.government', 'Government')}</option>
        </select>

        {/* Notifications */}
        <button className="relative p-2 text-gray-500 hover:bg-white dark:hover:bg-dark-800 rounded-full transition-colors border border-transparent hover:border-gray-200 dark:hover:border-dark-700">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 border-2 border-gray-50 dark:border-dark-950 rounded-full"></span>
        </button>

        {/* Profile */}
        <button className="w-10 h-10 rounded-full border-2 border-white dark:border-dark-800 overflow-hidden shadow-sm">
          <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="Profile" className="w-full h-full object-cover" />
        </button>
      </div>
    </header>
  );
}
