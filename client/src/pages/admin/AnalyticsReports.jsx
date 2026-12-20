import React, { useState, useEffect } from 'react';
import { api } from '../../api/api.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import {
  BarChart3,
  Download,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  MapPin,
  RefreshCw,
  FileSpreadsheet,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const AnalyticsReports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const { showToast } = useNotifications();

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/admin');
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      await api.downloadCSV('/dashboard/export/complaints', `campus-complaints-full-report-${Date.now()}.csv`);
      showToast('CSV report downloaded successfully', 'success');
    } catch (err) {
      showToast('Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Synthesizing facility analytics and SLA metrics..." />;
  }

  const stats = data?.stats || {};
  const categoryStats = data?.categoryStats || [];
  const statusStats = data?.statusStats || [];
  const repeatedLocations = data?.repeatedLocations || [];

  const STATUS_COLORS = {
    Submitted: '#f59e0b',
    'In Progress': '#3b82f6',
    Resolved: '#10b981',
    Rejected: '#ef4444',
    Reopened: '#a855f7',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-teal-600" />
            Campus Facility Analytics & Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real data metrics calculated from database records for campus administration
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAnalytics}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-2xs transition-colors"
            title="Refresh analytics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleExportCSV}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-teal-700/20 transition-all disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {exporting ? 'Exporting...' : 'Export Full CSV Report'}
          </button>
        </div>
      </div>

      {/* Resolution SLA Metrics Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-teal-400 text-xs font-bold uppercase tracking-wider">
          <Clock className="w-4 h-4" />
          Resolution Turnaround Time (SLA)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="text-xs text-slate-400 block mb-1">Average Resolution Time</span>
            <p className="text-3xl font-black text-white">
              {stats.avgResolutionHours || 0} <span className="text-sm font-semibold text-teal-400">hours</span>
            </p>
            <span className="text-[11px] text-slate-400 mt-1 block">
              (~{((stats.avgResolutionHours || 0) / 24).toFixed(1)} days)
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="text-xs text-slate-400 block mb-1">Median Resolution Time</span>
            <p className="text-3xl font-black text-white">
              {stats.medianResolutionHours || 0} <span className="text-sm font-semibold text-teal-400">hours</span>
            </p>
            <span className="text-[11px] text-slate-400 mt-1 block">
              (~{((stats.medianResolutionHours || 0) / 24).toFixed(1)} days)
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700">
            <span className="text-xs text-slate-400 block mb-1">Total Resolved Issues</span>
            <p className="text-3xl font-black text-emerald-400">
              {stats.resolvedComplaints || 0}
            </p>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Out of {stats.totalComplaints || 0} total submissions
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Breakdown Bar Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-600" />
              Breakdown by Category
            </h3>
            <span className="text-[11px] text-slate-400">Frequency Analysis</span>
          </div>

          <div className="h-72 w-full">
            {categoryStats.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No category records recorded yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryStats} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" />
              Status Pipeline Distribution
            </h3>
            <span className="text-[11px] text-slate-400">Proportional Share</span>
          </div>

          <div className="h-72 w-full">
            {statusStats.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No status data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusStats}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={50}
                    paddingAngle={4}
                  >
                    {statusStats.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_COLORS[entry.status] || '#94a3b8'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Repeated Issues Hotspot Table */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Infrastructure Bottleneck Locations (Repeated Issues)
          </h3>
          <span className="text-xs text-slate-400">Flagged by automatic detection engine</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Campus Location</th>
                <th className="py-3 px-4">Total Reports</th>
                <th className="py-3 px-4">Repeated Flag Count</th>
                <th className="py-3 px-4">Risk Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {repeatedLocations.map((loc, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                    {loc.location}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    {loc.total}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {loc.repeated} repeat issues
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                        loc.repeated >= 2
                          ? 'bg-rose-100 text-rose-800'
                          : loc.repeated === 1
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {loc.repeated >= 2 ? 'High Attention' : loc.repeated === 1 ? 'Moderate Attention' : 'Normal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
