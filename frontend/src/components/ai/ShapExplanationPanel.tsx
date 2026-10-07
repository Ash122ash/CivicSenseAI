import React from 'react';
import { ShapContribution } from '../../types/incident';
import { Info, Sparkles } from 'lucide-react';

interface ShapExplanationPanelProps {
  factors: ShapContribution[];
  summary?: string;
}

export const ShapExplanationPanel: React.FC<ShapExplanationPanelProps> = ({
  factors,
  summary,
}) => {
  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Explainable AI (XAI) Attribution
            </h4>
            <p className="text-xs text-slate-500">
              Why did CivicSense assign this specific risk & priority?
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
          SHAP Shapley Values
        </span>
      </div>

      {summary && (
        <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
          <Info className="w-4 h-4 text-civic-navy-700 flex-shrink-0 mt-0.5" />
          <span>{summary}</span>
        </div>
      )}

      <div className="space-y-3.5">
        {factors.map((factor, idx) => {
          const widthPercent = Math.min(100, Math.max(15, factor.weight * 300));

          return (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  {factor.factor}
                </span>
                <span className="font-mono font-bold text-civic-navy-700">
                  {factor.impact}
                </span>
              </div>

              {/* Visualization bar */}
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-civic-teal-600 to-civic-navy-700 rounded-full transition-all duration-500"
                  style={{ width: `${widthPercent}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-500">{factor.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
