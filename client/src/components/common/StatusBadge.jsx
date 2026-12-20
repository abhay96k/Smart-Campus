import React from 'react';

export const StatusBadge = ({ status }) => {
  const getBadgeStyle = (status) => {
    switch (status) {
      case 'Submitted':
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200/80';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'Reopened':
        return 'bg-purple-50 text-purple-700 border-purple-200/80';
      // Lost & Found Statuses
      case 'Open':
        return 'bg-teal-50 text-teal-700 border-teal-200/80';
      case 'Claimed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/80';
      case 'Returned':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Closed':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getDotStyle = (status) => {
    switch (status) {
      case 'Submitted':
        return 'bg-amber-500 animate-pulse';
      case 'In Progress':
        return 'bg-blue-500 animate-pulse';
      case 'Resolved':
      case 'Returned':
        return 'bg-emerald-500';
      case 'Rejected':
        return 'bg-rose-500';
      case 'Reopened':
        return 'bg-purple-500';
      case 'Open':
        return 'bg-teal-500';
      case 'Claimed':
        return 'bg-indigo-500';
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeStyle(
        status
      )}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${getDotStyle(status)}`} />
      {status}
    </span>
  );
};
