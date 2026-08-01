import React from 'react';
import { Database, LayoutGrid, Building2 } from 'lucide-react';

export default function OverviewStats({ overview }) {
  if (!overview) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Total Patents Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center gap-5 hover:shadow-md transition-shadow">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
          <Database size={28} />
        </div>
        <div>
          <h3 className="text-gray-500 text-sm font-medium mb-1">Total Analyzed Patents</h3>
          <div className="text-3xl font-bold text-gray-900">{overview.totalPatents.toLocaleString()}</div>
          <p className="text-xs text-gray-400 mt-1">From 2010 to 2026</p>
        </div>
      </div>

      {/* Active Sectors Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center gap-5 hover:shadow-md transition-shadow">
        <div className="w-14 h-14 rounded-2xl bg-yellow-50 text-yellow-500 flex items-center justify-center shrink-0">
          <LayoutGrid size={28} />
        </div>
        <div>
          <h3 className="text-gray-500 text-sm font-medium mb-1">Active Tech Sectors</h3>
          <div className="text-3xl font-bold text-gray-900">{overview.activeSectors}</div>
          <p className="text-xs text-gray-400 mt-1">Core technical domains</p>
        </div>
      </div>

      {/* Top Companies Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-center hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-coral-50 text-[#FF6B6B] flex items-center justify-center shrink-0">
            <Building2 size={20} />
          </div>
          <h3 className="text-gray-500 text-sm font-medium">Top Contributors</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {overview.topCompanies.map((company) => (
            <span key={company} className="px-3 py-1 bg-gray-50 text-gray-700 rounded-full text-xs font-semibold border border-gray-100">
              {company}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
