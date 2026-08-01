import React from 'react';
import Card from '../common/Card';
import { Database, Scissors, FileText, Brain, Search, Network, LayoutDashboard, ArrowRight } from 'lucide-react';

const PipelineFlow = () => {
  const steps = [
    { icon: Database, label: "Data Import", desc: "Raw Patent Corpus" },
    { icon: Scissors, label: "Cleaning", desc: "Text Preprocessing" },
    { icon: FileText, label: "TF-IDF", desc: "Feature Engineering" },
    { icon: Brain, label: "Classification", desc: "Predict Sector" },
    { icon: Search, label: "Similarity", desc: "Cosine Similarity" },
    { icon: Network, label: "Clustering", desc: "K-Means + PCA" },
    { icon: LayoutDashboard, label: "Dashboard", desc: "Interactive UI" }
  ];

  return (
    <Card title="Data Pipeline Workflow" className="w-full overflow-hidden">
      <div className="flex items-start overflow-x-auto py-6 px-2 min-w-full no-scrollbar">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center group min-w-[120px]">
                <div className="w-16 h-16 rounded-2xl bg-dark-900 border border-slate-700 flex items-center justify-center mb-3 group-hover:border-primary-500 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-all duration-300">
                  <Icon className="w-8 h-8 text-primary-400 group-hover:text-primary-300 transition-colors" />
                </div>
                <h4 className="font-semibold text-slate-200 text-sm text-center">{step.label}</h4>
                <p className="text-xs text-slate-400 text-center mt-1 px-2">{step.desc}</p>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex items-center justify-center h-16 px-2">
                  <ArrowRight className="w-5 h-5 text-slate-600" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </Card>
  );
};

export default PipelineFlow;
