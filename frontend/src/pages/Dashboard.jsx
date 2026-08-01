import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { patentService } from '../services/patentService';
import OverviewStats from '../components/dashboard/OverviewStats';
import SectorAnalytics from '../components/dashboard/SectorAnalytics';
import TrendsCharts from '../components/dashboard/TrendsCharts';
import { useAnalysis } from '../contexts/AnalysisContext';

export default function Dashboard() {
  const { t } = useTranslation();
  const { recentAnalysis } = useAnalysis();
  
  const [trendsData, setTrendsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrends = async () => {
      setLoading(true);
      try {
        const data = await patentService.getDashboardTrends();
        setTrendsData(data);
      } catch (error) {
        console.error("Failed to fetch dashboard trends", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrends();
  }, []);

  if (loading || !trendsData) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading Vibrant Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 p-4">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          Platform Overview <Sparkles className="text-yellow-400" size={24} />
        </h1>
        <p className="text-gray-500 mt-1">Quantum Patent Intelligence dataset insights and trends.</p>
      </div>

      {/* Overview Stats */}
      <OverviewStats overview={trendsData.overview} />

      {/* Main Grid: Sector Analytics and Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Sector Analytics */}
        <div className="lg:col-span-1 h-[500px]">
          <SectorAnalytics data={trendsData.sectorDistribution} />
        </div>

        {/* Right Column: Trends Charts */}
        <div className="lg:col-span-2 flex flex-col gap-8 h-full">
          <TrendsCharts 
            yearlyTrends={trendsData.yearlyTrends} 
            topKeywords={trendsData.topKeywords}
            companyComparison={trendsData.companyComparison}
          />
        </div>
      </div>

      {/* Latest Analysis Results (If any) */}
      {recentAnalysis && (
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl p-8 shadow-sm border border-blue-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
             <Sparkles size={120} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30">
                <Sparkles size={24} />
              </div>
              <div>
                <h2 className="font-bold text-2xl text-gray-900 leading-tight">Latest Analysis Result</h2>
                <p className="text-sm text-gray-600 font-medium">{recentAnalysis.predictions[0].sector} Analysis</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Extracted Insights</h3>
                <ul className="space-y-3">
                  {Object.entries(recentAnalysis.insights).map(([key, value], idx) => (
                    <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-[#FF6B6B] mt-0.5 font-bold">•</span>
                      <span><strong className="text-gray-900 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</strong> {value}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider mb-2">Confidence Score</h3>
                  <div className="flex items-end gap-2 mb-4">
                    <span className="text-5xl font-extrabold text-[#0A84FF]">{(recentAnalysis.predictions[0].probability * 100).toFixed(0)}%</span>
                    <span className="text-sm text-gray-500 mb-2 font-medium">High Accuracy</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    This patent aligns strongly with the <strong>{recentAnalysis.predictions[0].sector}</strong> sector, specifically based on our semantic analysis.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
