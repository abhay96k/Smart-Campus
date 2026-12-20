import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api.js';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import {
  FileText,
  Search,
  Filter,
  PlusCircle,
  MapPin,
  Calendar,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

export const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');

  const categories = [
    'All',
    'Electrical',
    'Plumbing',
    'Cleaning',
    'Furniture',
    'Internet',
    'Classroom',
    'Other',
  ];

  const statuses = ['All', 'Submitted', 'In Progress', 'Resolved', 'Rejected', 'Reopened'];

  useEffect(() => {
    const fetchComplaints = async () => {
      setLoading(true);
      try {
        let query = `/complaints/my?limit=50`;
        if (status !== 'All') query += `&status=${status}`;
        if (category !== 'All') query += `&category=${category}`;
        if (search.trim()) query += `&search=${encodeURIComponent(search.trim())}`;

        const res = await api.get(query);
        if (res.success) {
          setComplaints(res.complaints || []);
        }
      } catch (err) {
        console.error('Failed to fetch complaints:', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchComplaints, 250);
    return () => clearTimeout(timer);
  }, [status, category, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-teal-600" />
            My Maintenance Complaints
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track real-time progress and history of all issues you reported
          </p>
        </div>

        <Link
          to="/student/complaints/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Submit New Complaint
        </Link>
      </div>

      {/* Filters bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, CMP ID, location..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Statuses</option>
              {statuses.filter((s) => s !== 'All').map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Categories</option>
              {categories.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <LoadingSpinner text="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No complaints found"
          description={
            search || status !== 'All' || category !== 'All'
              ? 'No complaints matched your search filter criteria.'
              : 'You have not submitted any campus maintenance complaints yet.'
          }
          actionText="Submit a Complaint"
          actionLink="/student/complaints/new"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((c) => (
            <Link
              key={c._id}
              to={`/student/complaints/${c._id}`}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-teal-300 hover:shadow-xs transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {c.complaintId}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                  </div>
                </div>

                <h3 className="font-bold text-sm text-slate-900 group-hover:text-teal-600 transition-colors line-clamp-1">
                  {c.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 mt-1 mb-4 leading-relaxed">
                  {c.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {c.location} {c.roomNumber ? `(${c.roomNumber})` : ''}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-700">
                    {c.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                  {c.isRepeatedIssue && (
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Repeated
                    </span>
                  )}
                  {c.assignedTo && (
                    <span className="text-[10px] text-blue-600 font-medium">
                      Assigned: {c.assignedTo.name}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
