import React from 'react';
import Card from '../common/Card';
import { useTranslation } from 'react-i18next';

const ClassificationCard = ({ predictions }) => {
  const { t } = useTranslation();

  if (!predictions || predictions.length === 0) return null;

  return (
    <Card title={t('analyze.top_predictions')}>
      <div className="space-y-4">
        {predictions.map((pred, idx) => (
          <div key={idx} className="space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-slate-200">{pred.sector}</span>
              <span className="text-primary-400">{(pred.probability * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-dark-900 rounded-full h-2.5 border border-slate-700">
              <div
                className="bg-primary-600 h-2.5 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${pred.probability * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default ClassificationCard;
