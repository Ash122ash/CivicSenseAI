import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive?: boolean;
    isNeutral?: boolean;
  };
  highlightColor?: 'default' | 'critical' | 'high' | 'warning' | 'teal';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  highlightColor = 'default',
}) => {
  const getBorderColor = () => {
    switch (highlightColor) {
      case 'critical':
        return 'border-l-4 border-l-red-600';
      case 'high':
        return 'border-l-4 border-l-orange-500';
      case 'warning':
        return 'border-l-4 border-l-amber-500';
      case 'teal':
        return 'border-l-4 border-l-teal-600';
      default:
        return 'border-l-4 border-l-civic-navy-700';
    }
  };

  return (
    <div
      className={`bg-white rounded-xl p-5 border border-slate-200 shadow-subtle ${getBorderColor()} transition-all duration-200 hover:shadow-elevated`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className="p-2.5 rounded-lg bg-slate-50 text-slate-700 border border-slate-100">
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center text-xs">
          <span
            className={`font-semibold ${
              trend.isNeutral
                ? 'text-slate-500'
                : trend.isPositive
                ? 'text-emerald-700'
                : 'text-red-700'
            }`}
          >
            {trend.value}
          </span>
          <span className="ml-1 text-slate-400">vs last 30 days</span>
        </div>
      )}
    </div>
  );
};
