import React from 'react';

const Card = ({ children, title, className = '' }) => {
  return (
    <div className={`bg-dark-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg ${className}`}>
      {title && (
        <div className="px-6 py-4 border-b border-slate-700 bg-dark-900/50">
          <h3 className="text-lg font-medium text-slate-100">{title}</h3>
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};

export default Card;
