import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Globe, ZoomIn, ZoomOut, Share2, Filter, Sparkles } from 'lucide-react';
import { patentService } from '../services/patentService';

const COLORS = {
  'Computing': '#3b82f6', // blue
  'Networking': '#10b981', // green
  'Materials': '#84cc16', // lime
  'Hardware': '#ef4444', // red
  'Sensing': '#eab308'  // yellow
};

export default function Explorer() {
  const { t } = useTranslation();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('clustering'); // 'clustering', 'timeline', '3d'
  const [activeFilters, setActiveFilters] = useState(['Computing', 'Networking', 'Materials']); // Default all on

  useEffect(() => {
    const fetchClusters = async () => {
      try {
        const result = await patentService.getClusters();
        setData(result);
      } catch (error) {
        console.error("Failed to load clusters", error);
      } finally {
        setLoading(false);
      }
    };
    fetchClusters();
  }, []);

  // Use dummy data if backend isn't mapped perfectly to colors yet
  const displayData = data.length > 0 ? data : Array.from({ length: 300 }).map((_, i) => {
    const categories = ['Computing', 'Networking', 'Materials'];
    const cat = categories[Math.floor(Math.random() * categories.length)];
    let cx, cy;
    if(cat === 'Computing') { cx = -5; cy = 2; }
    else if(cat === 'Networking') { cx = 5; cy = 5; }
    else { cx = 2; cy = -6; }
    return {
      x: cx + (Math.random() * 8 - 4),
      y: cy + (Math.random() * 8 - 4),
      z: Math.random() * 100 + 50,
      category: cat,
      title: `Patent ${i}`
    };
  });
  // Filter the display data based on active filters (support both frontend mock 'category' and backend 'sector')
  const filteredData = displayData.filter(d => activeFilters.includes(d.category || d.sector));

  const toggleFilter = (filterName) => {
    setActiveFilters(prev => 
      prev.includes(filterName) 
        ? prev.filter(f => f !== filterName) 
        : [...prev, filterName]
    );
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-500 mb-1">Explorer View</h1>
        <p className="text-gray-500 dark:text-gray-400">Mapping the Quantum Landscape: Supercomputing & Cryogenics</p>
      </div>
      
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Main Chart Area */}
        <div className="flex-1 bg-white dark:bg-dark-900 rounded-3xl shadow-sm border border-gray-100 dark:border-dark-800 relative flex flex-col overflow-hidden">
          
          {/* Top Right Controls */}
          <div className="absolute top-6 right-6 flex items-center gap-2 bg-gray-50 dark:bg-dark-800 p-1.5 rounded-full z-10 border border-gray-200 dark:border-dark-700">
            <button 
              onClick={() => setViewMode('clustering')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${viewMode === 'clustering' ? 'bg-white dark:bg-dark-900 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              Clustering
            </button>
            <button 
              onClick={() => setViewMode('timeline')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${viewMode === 'timeline' ? 'bg-white dark:bg-dark-900 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              Timeline
            </button>
            <button 
              onClick={() => setViewMode('3d')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${viewMode === '3d' ? 'bg-white dark:bg-dark-900 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              3D Map
            </button>
          </div>

          {/* Map Controls */}
          <div className="absolute top-24 right-6 flex flex-col gap-2 z-10">
            <button className="w-10 h-10 bg-white dark:bg-dark-800 rounded-full shadow-sm border border-gray-100 dark:border-dark-700 flex items-center justify-center text-blue-600 hover:bg-gray-50">
              <Globe size={18} />
            </button>
            <button className="w-10 h-10 bg-white dark:bg-dark-800 rounded-full shadow-sm border border-gray-100 dark:border-dark-700 flex items-center justify-center text-blue-600 hover:bg-gray-50">
              <ZoomIn size={18} />
            </button>
            <button className="w-10 h-10 bg-white dark:bg-dark-800 rounded-full shadow-sm border border-gray-100 dark:border-dark-700 flex items-center justify-center text-blue-600 hover:bg-gray-50">
              <ZoomOut size={18} />
            </button>
          </div>

          <div className="flex-1 w-full h-full p-4 relative" style={{ backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
             {/* Big blurred background circles for clusters */}
             <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-100/50 rounded-full blur-xl mix-blend-multiply dark:mix-blend-lighten pointer-events-none"></div>
             <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-green-100/50 rounded-full blur-xl mix-blend-multiply dark:mix-blend-lighten pointer-events-none"></div>
             <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-lime-100/50 rounded-full blur-xl mix-blend-multiply dark:mix-blend-lighten pointer-events-none"></div>
             <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-red-100/50 rounded-full blur-xl mix-blend-multiply dark:mix-blend-lighten pointer-events-none"></div>

            {viewMode === 'clustering' && (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <XAxis type="number" dataKey="x" hide domain={['-dataMax - 5', 'dataMax + 5']} />
                  <YAxis type="number" dataKey="y" hide domain={['-dataMax - 5', 'dataMax + 5']} />
                  <ZAxis type="number" dataKey="z" range={[20, 60]} />
                  <Tooltip 
                    cursor={{strokeDasharray: '3 3'}}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-gray-900 text-white text-xs p-2 rounded-lg shadow-xl">
                            <p className="font-semibold">{payload[0].payload.title || 'Patent'}</p>
                            <p className="text-gray-300">{payload[0].payload.category || payload[0].payload.sector}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Scatter name="Patents" data={filteredData}>
                    {filteredData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.category] || COLORS[entry.sector] || '#3b82f6'} opacity={0.8} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            )}

            {viewMode === '3d' && (
              <div className="w-full h-full flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200">Interactive 3D Map</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Loading WebGL Context... (Placeholder for 3D View)</p>
              </div>
            )}

            {viewMode === 'timeline' && (
              <div className="w-full h-full flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 text-blue-500 opacity-50 mb-4">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200">Innovation Timeline</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Historical cluster evolution will be displayed here.</p>
              </div>
            )}
          </div>

          {/* Bottom Floating Filter Bar */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md p-2 rounded-full shadow-lg border border-gray-200 dark:border-dark-700">
            <button className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 shadow-sm transition-colors">
              <Filter size={18} />
            </button>
            <div className="w-px h-6 bg-gray-300 dark:bg-dark-700 mx-1"></div>
            
            <button 
              onClick={() => toggleFilter('Computing')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${activeFilters.includes('Computing') ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-100 dark:hover:bg-dark-800'}`}
            >
              Computing
            </button>
            
            <button 
              onClick={() => toggleFilter('Networking')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${activeFilters.includes('Networking') ? 'bg-green-100 text-green-700 border-green-200' : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-100 dark:hover:bg-dark-800'}`}
            >
              Networking
            </button>
            
            <button 
              onClick={() => toggleFilter('Materials')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${activeFilters.includes('Materials') ? 'bg-red-100 text-red-700 border-red-200' : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-100 dark:hover:bg-dark-800'}`}
            >
              Materials
            </button>

            <div className="w-px h-6 bg-gray-300 dark:bg-dark-700 mx-1"></div>
            <button className="w-10 h-10 text-gray-500 hover:text-gray-900 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors">
              <Share2 size={18} />
            </button>
          </div>
        </div>

        {/* Right Sidebar Area */}
        <div className="w-80 flex flex-col gap-6">
          
          {/* Top Assignees */}
          <div className="bg-white dark:bg-dark-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-dark-800">
            <div className="flex items-center gap-2 mb-6">
              <div className="text-blue-600"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg></div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Top Assignees</h3>
            </div>
            
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">Q</span>
                    <span className="font-medium text-sm">QuantiCorp</span>
                  </div>
                  <span className="text-xs bg-gray-100 dark:bg-dark-800 px-2 py-1 rounded-full font-semibold">128 Patents</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-dark-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-blue-600 w-[80%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">A</span>
                    <span className="font-medium text-sm">AtomLabs</span>
                  </div>
                  <span className="text-xs bg-gray-100 dark:bg-dark-800 px-2 py-1 rounded-full font-semibold">94 Patents</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-dark-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-green-500 w-[60%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">S</span>
                    <span className="font-medium text-sm">SuperNodes</span>
                  </div>
                  <span className="text-xs bg-gray-100 dark:bg-dark-800 px-2 py-1 rounded-full font-semibold">42 Patents</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-dark-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-red-500 w-[30%]"></div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-blue-600 rounded-3xl p-6 shadow-sm text-white flex-1 flex flex-col justify-between shadow-blue-600/20">
            <div>
              <div className="flex items-center gap-2 mb-4 text-blue-100">
                <Sparkles size={18} />
                <h3 className="font-semibold text-white">AI Insights</h3>
              </div>
              <p className="text-sm leading-relaxed text-blue-50 mb-6">
                A significant patent density spike observed in "Cryogenic Cooling Architecture" over the last quarter.
              </p>
              <div className="bg-blue-500/30 rounded-2xl p-4 border border-blue-400/30 mb-6">
                <div className="text-[10px] uppercase font-bold tracking-wider text-blue-200 mb-2">Suggested Action</div>
                <p className="text-sm font-medium">Investigate overlap with Project Zenith cooling patents.</p>
              </div>
            </div>
            
            <button className="w-full py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors">
              Generate Report
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}
