import React from 'react';
import PipelineFlow from '../components/about/PipelineFlow';
import ModelsList from '../components/about/ModelsList';
import Card from '../components/common/Card';
import { Users } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">About the Platform</h1>
        <p className="text-slate-400 max-w-3xl">
          The Quantum Patent Intelligence Platform leverages advanced Machine Learning and Natural Language Processing to extract meaningful insights from thousands of complex quantum technology patents.
        </p>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-slate-100 mb-6">Pipeline Architecture</h2>
        <PipelineFlow />
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-100 mb-6">ML/NLP Technologies Used</h2>
        <ModelsList />
      </section>

      <section>
        <Card title={
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            <span>Team Members</span>
          </div>
        }>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Replace with actual team members if provided */}
            {['rgdalharbi4', 'Contributor 2', 'Contributor 3', 'Contributor 4'].map((member, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-dark-900 border border-slate-700">
                <div className="w-10 h-10 rounded-full bg-primary-900/50 flex items-center justify-center text-primary-400 font-bold">
                  {member.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-slate-200">{member}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};

export default About;
