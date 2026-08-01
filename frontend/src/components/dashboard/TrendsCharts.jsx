import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Award, Hash } from 'lucide-react';

export default function TrendsCharts({ yearlyTrends, topKeywords, companyComparison }) {
  if (!yearlyTrends || !companyComparison) return null;

  return (
    <div className="flex flex-col gap-6 h-full">
      
      {/* Yearly Trends Line Chart */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-green-50 text-[#2ED573] flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Patents Over Time</h2>
        </div>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={yearlyTrends} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                itemStyle={{ color: '#0A84FF', fontWeight: 'bold' }}
              />
              <Line 
                type="monotone" 
                dataKey="volume" 
                stroke="#0A84FF" 
                strokeWidth={4} 
                dot={{ r: 4, fill: '#0A84FF', strokeWidth: 2, stroke: '#fff' }} 
                activeDot={{ r: 6, fill: '#FF6B6B', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        
        {/* Top Companies Bar Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-yellow-50 text-[#FFD93D] flex items-center justify-center">
              <Award size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Top Organizations</h2>
          </div>
          <div className="w-full h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={companyComparison} layout="vertical" margin={{ top: 0, right: 20, left: -20, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontSize: 13, fontWeight: 500}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="volume" fill="#0A84FF" radius={[0, 8, 8, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Keywords / Innovation Themes */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#A55EEA] flex items-center justify-center">
              <Hash size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Innovation Themes</h2>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-4">
            {topKeywords && topKeywords.map((kw, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-semibold text-gray-700">{kw.text}</span>
                  <span className="text-gray-400 font-medium">{kw.weight}%</span>
                </div>
                <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full" 
                    style={{ width: `${kw.weight}%`, backgroundColor: ['#0A84FF', '#FF6B6B', '#FFD93D', '#2ED573', '#A55EEA'][idx % 5] }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
      </div>
    </div>
  );
}
