import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../api/api.js';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Search,
  ArrowRight,
  MapPin,
  Calendar,
  PackageSearch,
  Sparkles,
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/student');
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error fetching student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading student portal..." />;
  }

  const stats = data?.stats || {};
  const recentComplaints = data?.recentComplaints || [];
  const recentItems = data?.recentItems || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Student Facilities Portal &bull; {user?.department || 'Campus'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Track your campus maintenance requests in real-time and search or report lost belongings across campus facilities.
          </p>

          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to="/student/complaints/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Report Campus Issue
            </Link>
            <Link
              to="/lost-found/report"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <PackageSearch className="w-4 h-4 text-teal-400" />
              Report Lost/Found Item
            </Link>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">My Reports</span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {stats.totalComplaints || 0}
          </p>
          <span className="text-[11px] text-slate-400">Total submitted</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-700">Pending Review</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">
            {stats.submittedComplaints || 0}
          </p>
          <span className="text-[11px] text-amber-600/80">Awaiting staff pickup</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-blue-700">In Progress</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-blue-600">
            {stats.inProgressComplaints || 0}
          </p>
          <span className="text-[11px] text-blue-600/80">Technician working</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-700">Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
            {stats.resolvedComplaints || 0}
          </p>
          <span className="text-[11px] text-emerald-600/80">Successfully fixed</span>
        </div>
      </div>

      {/* Main Content Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recent Complaints (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" />
              My Recent Complaints
            </h2>
            <Link
              to="/student/complaints"
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              View All ({stats.totalComplaints || 0})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentComplaints.length === 0 ? (
            <EmptyState
              title="No maintenance complaints submitted"
              description="Have an electrical, plumbing, or classroom facility issue? Report it now to have campus technicians dispatched."
              actionText="Submit First Complaint"
              actionLink="/student/complaints/new"
            />
          ) : (
            <div className="space-y-3">
              {recentComplaints.map((c) => (
                <Link
                  key={c._id}
                  to={`/student/complaints/${c._id}`}
                  className="block bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 hover:border-teal-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {c.complaintId}
                      </span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-teal-600 transition-colors line-clamp-1">
                    {c.title}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-1 mt-1 mb-3">
                    {c.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 pt-3 border-t border-slate-100 gap-2">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.location} {c.roomNumber ? `(Room ${c.roomNumber})` : ''}</span>
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">
                      Category: <span className="text-slate-800 font-semibold">{c.category}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Campus Lost & Found Quick Feed */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-teal-600" />
              Recent Lost & Found
            </h2>
            <Link
              to="/lost-found"
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              Browse All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentItems.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No active lost or found listings right now.
            </div>
          ) : (
            <div className="space-y-3">
              {recentItems.map((item) => (
                <Link
                  key={item._id}
                  to={`/lost-found/${item._id}`}
                  className="block bg-white p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 hover:shadow-xs transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 font-extrabold text-xs ${
                        item.type === 'Lost'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-teal-50 text-teal-700 border border-teal-200'
                      }`}
                    >
                      {item.type}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <StatusBadge status={item.status} />
                        <span className="text-[10px] text-slate-400">
                          {new Date(item.dateLostOrFound).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2">
            <p className="font-bold text-slate-800">Lost an essential item?</p>
            <p className="leading-relaxed">
              Post a report immediately so campus security and fellow students can help return it.
            </p>
            <Link
              to="/lost-found/report"
              className="inline-block text-xs font-bold text-teal-600 hover:text-teal-700"
            >
              Post a report now &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
