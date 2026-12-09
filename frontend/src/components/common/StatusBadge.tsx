import React from 'react';
import { IncidentStatus } from '../../types/incident';

interface StatusBadgeProps {
  status: IncidentStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStyle = () => {
    switch (status) {
      case 'REPORTED':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'ANALYZING':
        return 'bg-purple-50 text-purple-700 border-purple-200 animate-pulse';
      case 'NEEDS_REVIEW':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'VERIFIED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'ASSIGNED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'IN_PROGRESS':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'REVIEW_REQUESTED':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200';
      case 'RESOLVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'DUPLICATE':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatText = (text: string) => text.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyle()}`}
    >
      {formatText(status)}
    </span>
  );
};
