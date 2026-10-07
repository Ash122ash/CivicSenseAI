import React from 'react';

interface RiskScoreGaugeProps {
  score: number; // 0 to 100
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskScoreGauge: React.FC<RiskScoreGaugeProps> = ({
  score,
  title,
  subtitle,
}) => {
  const getColor = () => {
    if (score >= 85) return 'text-red-600 bg-red-50 border-red-200';
    if (score >= 70) return 'text-orange-600 bg-orange-50 border-orange-200';
    if (score >= 45) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  };

  const getTier = () => {
    if (score >= 85) return 'CRITICAL TIER';
    if (score >= 70) return 'HIGH TIER';
    if (score >= 45) return 'MEDIUM TIER';
    return 'LOW TIER';
  };

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-subtle flex flex-col items-center text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </p>

      <div
        className={`my-3 w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center font-bold ${getColor()}`}
      >
        <span className="text-2xl font-mono tracking-tight">{Math.round(score)}</span>
        <span className="text-[10px] opacity-75 font-normal">/ 100</span>
      </div>

      <span className="text-[11px] font-bold tracking-wide uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
        {getTier()}
      </span>

      {subtitle && <p className="mt-2 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
};
