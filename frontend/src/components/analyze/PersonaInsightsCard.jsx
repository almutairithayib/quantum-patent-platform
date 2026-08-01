import React from 'react';
import Card from '../common/Card';
import { useTranslation } from 'react-i18next';
import { Briefcase, Building, Microscope } from 'lucide-react';

const PersonaInsightsCard = ({ persona, insights }) => {
  const { t } = useTranslation();

  if (!insights) return null;

  const renderInvestorInsights = () => (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.trl')}</h4>
        <p className="text-slate-200">{insights.trl}</p>
      </div>
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.market_potential')}</h4>
        <p className="text-slate-200">{insights.marketPotential}</p>
      </div>
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.value_prop')}</h4>
        <p className="text-slate-200">{insights.valueProp}</p>
      </div>
    </div>
  );

  const renderGovernmentInsights = () => (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.strategic_alignment')}</h4>
        <p className="text-slate-200">{insights.strategicAlignment}</p>
      </div>
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.regulatory_impact')}</h4>
        <p className="text-slate-200">{insights.regulatoryImpact}</p>
      </div>
    </div>
  );

  const renderResearcherInsights = () => (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.ipc_codes')}</h4>
        <div className="flex gap-2">
          {insights.ipcCodes.map((code, idx) => (
            <span key={idx} className="bg-primary-900/50 text-primary-300 px-2 py-1 rounded text-sm border border-primary-800">
              {code}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-medium text-slate-400 mb-1">{t('analyze.prior_art')}</h4>
        <p className="text-slate-200">{insights.priorArt}</p>
      </div>
    </div>
  );

  const getIcon = () => {
    switch (persona) {
      case 'investor': return <Briefcase className="w-5 h-5 text-emerald-400" />;
      case 'government': return <Building className="w-5 h-5 text-blue-400" />;
      case 'researcher': return <Microscope className="w-5 h-5 text-purple-400" />;
      default: return null;
    }
  };

  return (
    <Card title={
      <div className="flex items-center gap-2">
        {getIcon()}
        <span>{t('analyze.persona_insights')}</span>
      </div>
    } className="border-primary-500/30">
      {persona === 'investor' && renderInvestorInsights()}
      {persona === 'government' && renderGovernmentInsights()}
      {persona === 'researcher' && renderResearcherInsights()}
    </Card>
  );
};

export default PersonaInsightsCard;
