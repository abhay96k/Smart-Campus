import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/api.js';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import {
  FileText,
  MapPin,
  Calendar,
  Clock,
  User,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Building,
  Shield,
  Image as ImageIcon,
} from 'lucide-react';

export const ComplaintDetails = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchComplaint = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/complaints/${id}`);
        if (res.success) {
          setComplaint(res.complaint);
        }
      } catch (err) {
        setError(err.message || 'Failed to load complaint details.');
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id]);

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading complaint timeline..." />;
  }

  if (error || !complaint) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="p-6 bg-white rounded-2xl border border-slate-200">
          <p className="text-sm font-semibold text-rose-600 mb-4">{error || 'Complaint not found.'}</p>
          <Link
            to="/student/complaints"
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Complaints
          </Link>
        </div>
      </div>
    );
  }

  const statusHistory = complaint.statusHistory || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/student/complaints')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Complaints
        </button>
        <span className="font-mono text-xs font-extrabold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
          {complaint.complaintId}
        </span>
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={complaint.status} />
                <PriorityBadge priority={complaint.priority} />
                <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                  {complaint.category}
                </span>
                {complaint.isRepeatedIssue && (
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-600" /> Repeated Bottleneck
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {complaint.title}
              </h1>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-[11px] font-semibold text-slate-400 block">Reported on</span>
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1 sm:justify-end mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {new Date(complaint.createdAt).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Issue Description
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
              {complaint.description}
            </p>
          </div>

          {/* Location & Room */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-teal-600 shrink-0" />
              <div>
                <span className="text-slate-400 block">Campus Location</span>
                <span className="font-bold text-slate-800 text-sm">{complaint.location}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <Building className="w-5 h-5 text-teal-600 shrink-0" />
              <div>
                <span className="text-slate-400 block">Room / Specific Spot</span>
                <span className="font-bold text-slate-800 text-sm">
                  {complaint.roomNumber || 'General Area / Unspecified'}
                </span>
              </div>
            </div>
          </div>

          {/* Assigned Staff Info */}
          {complaint.assignedTo ? (
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                  {complaint.assignedTo.name?.charAt(0)}
                </div>
                <div>
                  <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                    Assigned Technician
                  </span>
                  <p className="font-bold text-sm text-slate-900">{complaint.assignedTo.name}</p>
                </div>
              </div>
              <span className="text-xs text-blue-700 font-medium">
                {complaint.assignedTo.department || 'Campus Facilities'}
              </span>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Awaiting staff dispatch and technician assignment.</span>
            </div>
          )}

          {/* Photo Preview if uploaded */}
          {complaint.imageUrl && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4" /> Attached Evidence Photo
              </h3>
              <a
                href={complaint.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-block group overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={complaint.imageUrl}
                  alt="Complaint evidence"
                  className="max-h-72 w-auto object-cover rounded-xl group-hover:scale-102 transition-transform"
                />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Status History & Audit Log */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal-600" />
            Audit Trail & Status History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified chronological log of actions taken by campus facilities personnel
          </p>
        </div>

        <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {statusHistory.map((entry, idx) => (
            <div key={idx} className="relative group">
              {/* Dot */}
              <div
                className={`absolute -left-[27px] top-1.5 w-4 h-4 rounded-full border-2 border-white ${
                  entry.status === 'Resolved'
                    ? 'bg-emerald-500 ring-2 ring-emerald-200'
                    : entry.status === 'In Progress'
                    ? 'bg-blue-500 ring-2 ring-blue-200'
                    : entry.status === 'Rejected'
                    ? 'bg-rose-500 ring-2 ring-rose-200'
                    : 'bg-amber-500 ring-2 ring-amber-200'
                }`}
              />

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={entry.status} />
                    <span className="text-xs font-bold text-slate-800">
                      by {entry.changedByName || 'System'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(entry.changedAt).toLocaleString()}
                  </span>
                </div>

                {entry.reasonOrNote && (
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">
                    {entry.reasonOrNote}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
