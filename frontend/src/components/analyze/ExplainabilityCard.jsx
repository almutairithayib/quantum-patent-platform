import React from 'react';
import Card from '../common/Card';
import { useTranslation } from 'react-i18next';
import { Sparkles, Tag } from 'lucide-react';

const ExplainabilityCard = ({ summary, keywords }) => {
  const { t } = useTranslation();

  if (!summary && (!keywords || keywords.length === 0)) return null;

  return (
    <Card title={
      <div className="flex items-center gap-2 text-primary-400">
        <Sparkles className="w-5 h-5" />
        <span>{t('analyze.explainability')}</span>
      </div>
    }>
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">{t('analyze.ai_summary')}</h4>
          <div className="bg-dark-900/50 p-4 rounded-lg border border-slate-700 text-slate-300 text-sm leading-relaxed">
            {summary}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">{t('analyze.keywords')}</h4>
          <div className="flex flex-wrap gap-2">
            {keywords?.map((kw, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-dark-900 border border-slate-700 text-primary-300 hover:bg-dark-700 hover:border-primary-500/50 transition-colors cursor-default"
              >
                <Tag className="w-3 h-3" />
                {kw}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ExplainabilityCard;
