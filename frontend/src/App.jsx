import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Layout from './components/common/Layout';
import Dashboard from './pages/Dashboard';
import Analyze from './pages/Analyze';
import Explorer from './pages/Explorer';
import About from './pages/About';
import PlaceholderPage from './pages/PlaceholderPage';
import { AnalysisProvider } from './contexts/AnalysisContext';

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    // Dynamically set dir attribute based on language
    const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <AnalysisProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-dark-950 font-sans text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="analyze" element={<Analyze />} />
            <Route path="explorer" element={<Explorer />} />
            <Route path="about" element={<About />} />
            <Route path="analytics" element={<PlaceholderPage title="Analytics Dashboard" />} />
            <Route path="portfolio" element={<PlaceholderPage title="IP Portfolio Management" />} />
            <Route path="settings" element={<PlaceholderPage title="Platform Settings" />} />
            <Route path="support" element={<PlaceholderPage title="Help & Support" />} />
          </Route>
        </Routes>
        </div>
      </Router>
    </AnalysisProvider>
  );
}

export default App;
