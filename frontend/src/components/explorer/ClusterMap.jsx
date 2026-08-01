import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Card from '../common/Card';

const ClusterMap = ({ data }) => {
  // Define colors for different sectors
  const sectorColors = {
    'Hardware': '#3b82f6',     // blue-500
    'Software': '#10b981',     // emerald-500
    'Cryptography': '#8b5cf6', // violet-500
    'Sensing': '#f59e0b',      // amber-500
    'Default': '#64748b'       // slate-500
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-dark-800 border border-slate-700 p-3 rounded-lg shadow-xl max-w-xs">
          <p className="font-semibold text-slate-100 mb-1">{data.title}</p>
          <div className="text-xs text-slate-300 space-y-1">
            <p><span className="text-slate-500">ID:</span> {data.id}</p>
            <p><span className="text-slate-500">Sector:</span> {data.sector}</p>
            <p><span className="text-slate-500">Status:</span> {data.status}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card title="Patent Document Clusters" className="h-[600px] flex flex-col">
      <div className="flex-1 w-full h-full min-h-[450px]">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis type="number" dataKey="x" name="PCA 1" hide />
              <YAxis type="number" dataKey="y" name="PCA 2" hide />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Scatter name="Patents" data={data}>
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={sectorColors[entry.sector] || sectorColors.Default} 
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500">
            No cluster data available based on current filters.
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 justify-center text-xs">
        {Object.entries(sectorColors).filter(([k]) => k !== 'Default').map(([sector, color]) => (
          <div key={sector} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></div>
            <span className="text-slate-300">{sector}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default ClusterMap;
