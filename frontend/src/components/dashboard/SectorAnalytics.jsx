import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';

const VIBRANT_COLORS = ['#0A84FF', '#FF6B6B', '#FFD93D', '#2ED573', '#A55EEA', '#FD9644', '#2BCCB5'];

export default function SectorAnalytics({ data }) {
  const [activeIndex, setActiveIndex] = useState(null);

  if (!data || data.length === 0) return null;

  const onPieEnter = (_, index) => {
    setActiveIndex(index);
  };

  const onPieLeave = () => {
    setActiveIndex(null);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A84FF] flex items-center justify-center">
          <PieChartIcon size={20} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Sector Distribution</h2>
      </div>
      
      <div className="flex-1 w-full min-h-[300px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={80}
              outerRadius={120}
              paddingAngle={5}
              dataKey="value"
              onMouseEnter={onPieEnter}
              onMouseLeave={onPieLeave}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={VIBRANT_COLORS[index % VIBRANT_COLORS.length]} 
                  opacity={activeIndex === null || activeIndex === index ? 1 : 0.3}
                  className="transition-opacity duration-300 outline-none"
                />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', padding: '12px' }}
              itemStyle={{ fontWeight: 'bold' }}
              formatter={(value) => [`${value.toLocaleString()} Patents`, 'Volume']}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              iconType="circle"
              formatter={(value, entry) => <span className="text-gray-700 font-medium text-sm ml-1">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Text (Total) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <div className="text-sm text-gray-500 font-medium">Total Volume</div>
          <div className="text-2xl font-bold text-gray-900">
            {data.reduce((acc, curr) => acc + curr.value, 0).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
