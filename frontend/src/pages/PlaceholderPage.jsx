import React from 'react';

export default function PlaceholderPage({ title }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="w-24 h-24 text-blue-500 opacity-20 mb-6">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
          <line x1="8" y1="21" x2="16" y2="21"></line>
          <line x1="12" y1="17" x2="12" y2="21"></line>
        </svg>
      </div>
      <h2 className="text-3xl font-bold text-gray-700 dark:text-gray-200">{title}</h2>
      <p className="text-gray-500 dark:text-gray-400 mt-4 max-w-md">
        This page is currently under construction and will be available in the next release of the Quantum Patent Platform.
      </p>
    </div>
  );
}
