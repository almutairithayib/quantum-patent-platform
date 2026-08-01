import React from 'react';
import Card from '../common/Card';
import { Cpu, Braces, Layers } from 'lucide-react';

const ModelsList = () => {
  const models = [
    {
      title: "Classification Models",
      icon: Cpu,
      techniques: ["Logistic Regression", "Random Forest Classifier"],
      desc: "Used for multi-class sector prediction based on patent abstract text features."
    },
    {
      title: "Feature Representation",
      icon: Braces,
      techniques: ["TF-IDF (Term Frequency-Inverse Document Frequency)"],
      desc: "Transforms textual data into numerical vectors for algorithmic processing."
    },
    {
      title: "Clustering & Similarity",
      icon: Layers,
      techniques: ["K-Means Clustering", "PCA (Principal Component Analysis)", "Cosine Similarity"],
      desc: "Groups similar patents in a 2D projected space and ranks nearest neighbors."
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {models.map((model, idx) => {
        const Icon = model.icon;
        return (
          <Card key={idx} className="h-full hover:border-primary-500/50 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary-900/30 rounded-lg">
                <Icon className="w-6 h-6 text-primary-400" />
              </div>
              <h3 className="font-semibold text-slate-100">{model.title}</h3>
            </div>
            
            <ul className="space-y-2 mb-4">
              {model.techniques.map((tech, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0"></span>
                  {tech}
                </li>
              ))}
            </ul>
            
            <p className="text-xs text-slate-400 border-t border-slate-700/50 pt-3">
              {model.desc}
            </p>
          </Card>
        );
      })}
    </div>
  );
};

export default ModelsList;
