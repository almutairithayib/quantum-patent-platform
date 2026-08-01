import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import Analyze from '../pages/Analyze';
import Explorer from '../pages/Explorer';
import About from '../pages/About';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/analyze" element={<Analyze />} />
      <Route path="/explorer" element={<Explorer />} />
      <Route path="/about" element={<About />} />
    </Routes>
  );
};

export default AppRoutes;
