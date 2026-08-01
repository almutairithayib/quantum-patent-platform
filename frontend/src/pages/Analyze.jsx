import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { patentService } from '../services/patentService';
import { usePersona } from '../contexts/PersonaContext';
import { useAnalysis } from '../contexts/AnalysisContext';
import { FileText, UploadCloud, Sparkles, Paperclip, Search, Network, Cpu } from 'lucide-react';

export default function Analyze() {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const { setRecentAnalysis } = useAnalysis();
  
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [inputType, setInputType] = useState('text'); // 'text' or 'upload'

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const data = await patentService.analyzePatent("Analyzed Document", text, persona);
      setResult(data);
      setRecentAnalysis(data); // Save to global context for Dashboard
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analyze Intellectual Property</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-3xl">
          Upload your patent claim or full description. Our quantum-trained models will classify, extract keywords, and visualize the innovation landscape in seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Input & Extraction) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Input Card */}
          <div className="bg-white dark:bg-dark-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-dark-800">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-blue-600">
                <FileText size={18} />
                <h3 className="font-semibold text-gray-900 dark:text-white">Patent Input</h3>
              </div>
              <div className="flex bg-gray-100 dark:bg-dark-800 p-1 rounded-full">
                <button 
                  onClick={() => setInputType('text')}
                  className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide transition-colors ${inputType === 'text' ? 'bg-white dark:bg-dark-900 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                  Text
                </button>
                <button 
                  onClick={() => setInputType('upload')}
                  className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide transition-colors ${inputType === 'upload' ? 'bg-white dark:bg-dark-900 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
                >
                  Upload
                </button>
              </div>
            </div>

            <div className="relative">
              {inputType === 'text' ? (
                <textarea
                  className="w-full h-64 bg-gray-50 dark:bg-dark-950 border border-gray-200 dark:border-dark-700 rounded-2xl p-4 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none outline-none mb-4"
                  placeholder="Paste patent text or abstract here..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                ></textarea>
              ) : (
                <div className="w-full h-64 bg-gray-50 dark:bg-dark-950 border-2 border-dashed border-gray-200 dark:border-dark-700 rounded-2xl flex flex-col items-center justify-center text-gray-500 mb-4 hover:bg-gray-100 dark:hover:bg-dark-900 transition-colors cursor-pointer">
                  <UploadCloud size={40} className="mb-4 text-blue-500" />
                  <p className="font-medium text-gray-900 dark:text-gray-300">Click or drag file to this area to upload</p>
                  <p className="text-xs mt-1">Support for a single or bulk upload (PDF, TXT, DOCX).</p>
                </div>
              )}
              <button className="absolute bottom-8 right-4 bg-gray-200 dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-700 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm">
                <Sparkles size={14} className="text-amber-500" />
                Smart Clean
              </button>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleAnalyze}
                disabled={loading || !text.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white rounded-2xl py-3.5 font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
              >
                {loading ? <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span> : <><Search size={20} /> Start Analysis</>}
              </button>
              <button className="w-14 h-[52px] bg-white dark:bg-dark-800 border-2 border-gray-200 dark:border-dark-700 text-gray-500 rounded-2xl flex items-center justify-center hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
                <Paperclip size={20} />
              </button>
            </div>
          </div>

          {/* Extraction Insights */}
          <div className="bg-white dark:bg-dark-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-dark-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-semibold text-gray-900 dark:text-white">Extraction Insights</h3>
              <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                <span className="w-2 h-2 rounded-full bg-gray-300 animate-pulse"></span>
                Live Processing
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  <span>Quantum Sentiment</span>
                  <span>84% Precision</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-dark-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-gray-400 w-[84%]"></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  <span>Semantic Density</span>
                  <span>High Complex</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-dark-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-gray-400 w-[60%]"></div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (Entities & Results) */}
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-dark-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-dark-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Entity Detection</h3>
            
            <div className="flex flex-col gap-3 mb-6">
              <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium flex items-center gap-2 w-max">
                <Network size={16} /> Quantum Lattice
              </div>
              <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium flex items-center gap-2 w-max">
                <Cpu size={16} /> Superconducting
              </div>
              <div className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium flex items-center gap-2 w-max">
                <span className="w-4 h-4 border-2 border-current rounded-sm"></span> QKD Protocol
              </div>
              <div className="px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-medium flex items-center gap-2 w-max">
                <Network size={16} /> Decoherence
              </div>
              <div className="px-4 py-2 bg-gray-100 text-gray-700 dark:bg-dark-800 dark:text-gray-300 rounded-full text-sm font-medium flex items-center gap-2 w-max">
                <Network size={16} /> Entanglement
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-dark-950 rounded-2xl p-5 border-l-4 border-l-blue-600">
              <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-2">Recommended Classification</div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2 leading-tight">G06N 10/00 - Quantum Computing Systems</h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Based on detected lattice structures and decoherence mitigation methods mentioned in claims 4-7.
              </p>
            </div>
          </div>

          {/* Network Analysis Preview */}
          <div className="rounded-3xl shadow-sm overflow-hidden relative group h-64 bg-gray-900">
            {/* Simulated Network Image Background */}
            <div className="absolute inset-0 opacity-60 mix-blend-screen" style={{ backgroundImage: 'radial-gradient(circle at center, #2563eb 0%, transparent 70%)'}}></div>
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#ffffff33 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <div className="absolute inset-0 p-6 flex flex-col justify-end bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent">
              <div className="text-[10px] font-bold text-gray-300 uppercase tracking-wider mb-1">Network Analysis Preview</div>
              <h4 className="font-semibold text-white mb-4 text-lg">Technology Proximity</h4>
              <button className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 px-4 py-2 rounded-full text-xs font-semibold w-max transition-colors">
                Expand View
              </button>
            </div>

            <button className="absolute bottom-6 right-6 w-12 h-12 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors">
              <span className="text-2xl leading-none">+</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
