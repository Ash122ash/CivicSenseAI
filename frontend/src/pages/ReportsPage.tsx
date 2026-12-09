import React, { useState } from 'react';
import { AnalyticsPage } from './AnalyticsPage';
import { PredictionsPage } from './PredictionsPage';
import { BarChart3, BrainCircuit, Sparkles } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'predictions'>('analytics');

  return (
    <div className="space-y-6">
      {/* Top Level Tab Switcher */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-civic-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-civic-teal-400" />
            <span>Operational Reports & Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('predictions')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'predictions'
                ? 'bg-civic-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BrainCircuit className="w-4 h-4 text-purple-400" />
            <span>AI Risk Forecasting & Predictive Insights</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-[11px] font-mono">
          <Sparkles className="w-3.5 h-3.5 text-civic-teal-600" />
          <span>Unified City Governance Analytics</span>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'analytics' ? <AnalyticsPage /> : <PredictionsPage />}
    </div>
  );
};
