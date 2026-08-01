import React from 'react';
import Card from '../common/Card';
import { useTranslation } from 'react-i18next';

const SimilarityTable = ({ similarPatents }) => {
  const { t } = useTranslation();

  if (!similarPatents || similarPatents.length === 0) return null;

  return (
    <Card title={t('analyze.similar_patents')}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300 rtl:text-right">
          <thead className="text-xs text-slate-400 uppercase bg-dark-900 border-b border-slate-700">
            <tr>
              <th className="px-6 py-3 rounded-tl-lg rtl:rounded-tr-lg rtl:rounded-tl-none">{t('analyze.patent_id')}</th>
              <th className="px-6 py-3">{t('analyze.patent_title')}</th>
              <th className="px-6 py-3">{t('analyze.company')}</th>
              <th className="px-6 py-3 text-right rtl:text-left rounded-tr-lg rtl:rounded-tl-lg rtl:rounded-tr-none">{t('analyze.similarity')}</th>
            </tr>
          </thead>
          <tbody>
            {similarPatents.map((patent, idx) => (
              <tr 
                key={idx} 
                className="border-b border-slate-700/50 hover:bg-dark-800/50 transition-colors"
              >
                <td className="px-6 py-4 font-medium text-primary-300">
                  {patent.id}
                </td>
                <td className="px-6 py-4 max-w-xs truncate" title={patent.title}>
                  {patent.title}
                </td>
                <td className="px-6 py-4">
                  {patent.company}
                </td>
                <td className="px-6 py-4 text-right rtl:text-left">
                  <span className="px-2 py-1 bg-primary-900/50 text-primary-300 rounded text-xs font-semibold border border-primary-800">
                    {(patent.similarity * 100).toFixed(1)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default SimilarityTable;
