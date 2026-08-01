import React, { createContext, useContext, useState } from 'react';

const AnalysisContext = createContext();

export function AnalysisProvider({ children }) {
  const [recentAnalysis, setRecentAnalysis] = useState(null);

  return (
    <AnalysisContext.Provider value={{ recentAnalysis, setRecentAnalysis }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  return useContext(AnalysisContext);
}
