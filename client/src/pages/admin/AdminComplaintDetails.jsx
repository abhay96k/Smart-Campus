import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../api/api.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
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
  UserCheck,
  Edit3,
  Mail,
  Phone,
  Image as ImageIcon,
} from 'lucide-react';

export const AdminComplaintDetails = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [staffList, setStaffList] = useState([]);

  // Assignment state
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [assignNote, setAssignNote] = useState('');
  const [updatingAssign, setUpdatingAssign] = useState(false);

  // Status update state
  const [newStatus, setNewStatus] = useState('In Progress');
  const [statusReason, setStatusReason] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const fetchComplaintData = async () => {
    try {
      const res = await api.get(`/complaints/${id}`);
      if (res.success) {
        setComplaint(res.complaint);
        setNewStatus(res.complaint.status);
        setPriority(res.complaint.priority);
        setAssignedStaffId(res.complaint.assignedTo?._id || '');
      }
    } catch (err) {
      showToast(err.message || 'Failed to load complaint.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintData();

    // Load staff directory
    api.get('/users/staff')
      .then((res) => {
        if (res.success) setStaffList(res.staff || []);
      })
      .catch((err) => console.warn(err));
  }, [id]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setUpdatingAssign(true);
    try {
      const res = await api.patch(`/complaints/${id}/assign`, {
        staffId: assignedStaffId || null,
        priority,
        note: assignNote,
      });
      if (res.success) {
        showToast('Assignment and priority updated!', 'success');
        setAssignNote('');
        fetchComplaintData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to assign staff.', 'error');
    } finally {
      setUpdatingAssign(false);
    }
  };

  const handleStatusChange = async (e) => {
    e.preventDefault();
    if ((newStatus === 'Rejected' || newStatus === 'Reopened') && !statusReason.trim()) {
      showToast(`A mandatory reason is required when marking as ${newStatus}.`, 'error');
      return;
    }

    setUpdatingStatus(true);
    try {
      const res = await api.patch(`/complaints/${id}/status`, {
        status: newStatus,
        reasonOrNote: statusReason,
      });
      if (res.success) {
        showToast(`Status updated to ${newStatus}!`, 'success');
        setStatusReason('');
        fetchComplaintData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading administrative inspection view..." />;
  }

  if (!complaint) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-sm font-semibold text-rose-600 mb-4">Complaint not found.</p>
        <Link to="/admin/complaints" className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">
          Back to All Complaints
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/complaints')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Complaints Management
        </button>
        <span className="font-mono text-xs font-extrabold bg-slate-900 text-teal-400 px-3 py-1 rounded-lg">
          {complaint.complaintId}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Complaint Details (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                {complaint.category}
              </span>
              {complaint.isRepeatedIssue && (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-600" /> Repeated ({complaint.repeatCount} past issues)
                </span>
              )}
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {complaint.title}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Reported on {new Date(complaint.createdAt).toLocaleString()}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Problem Description
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
                {complaint.description}
              </p>
            </div>

            {/* Location & Room */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Location</span>
                  <span className="font-bold text-slate-800">{complaint.location}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
                <Building className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Room / Area</span>
                  <span className="font-bold text-slate-800">
                    {complaint.roomNumber || 'Not specified'}
                  </span>
                </div>
              </div>
            </div>

            {/* Student Reporter Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
              <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">
                Student Reporter Information
              </span>
              <div className="flex flex-wrap items-center justify-between gap-3 text-slate-700">
                <div>
                  <span className="font-bold text-sm text-slate-900">{complaint.reporter?.name}</span>
                  <span className="text-slate-500 block">
                    ID: {complaint.reporter?.studentId || 'N/A'} &bull; {complaint.reporter?.department}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {complaint.reporter?.email}
                  </span>
                  {complaint.reporter?.phone && (
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {complaint.reporter?.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Attached Photo */}
            {complaint.imageUrl && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" /> Attached Evidence Photo
                </h3>
                <a
                  href={complaint.imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block group overflow-hidden rounded-2xl border border-slate-200"
                >
                  <img
                    src={complaint.imageUrl}
                    alt="Evidence"
                    className="max-h-72 w-auto object-cover group-hover:scale-102 transition-transform"
                  />
                </a>
              </div>
            )}
          </div>

          {/* Audit History Timeline */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" />
              Status History & Audit Trail
            </h2>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {complaint.statusHistory?.map((entry, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[27px] top-1.5 w-4 h-4 rounded-full bg-slate-900 border-2 border-white ring-2 ring-slate-200" />
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={entry.status} />
                        <span className="font-bold text-slate-800">
                          {entry.changedByName || 'Staff'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(entry.changedAt).toLocaleString()}
                      </span>
                    </div>
                    {entry.reasonOrNote && (
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {entry.reasonOrNote}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Actions (Assign + Status) */}
        <div className="space-y-6">
          {/* Action 1: Assign Technician */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-teal-600" />
              Staff Assignment
            </h3>

            <form onSubmit={handleAssign} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assigned Technician
                </label>
                <select
                  value={assignedStaffId}
                  onChange={(e) => setAssignedStaffId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">-- Unassigned --</option>
                  {staffList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Priority Override
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assignment Note
                </label>
                <textarea
                  rows={2}
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="Instructions for technician..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={updatingAssign}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors disabled:opacity-50"
              >
                {updatingAssign ? 'Saving...' : 'Update Assignment'}
              </button>
            </form>
          </div>

          {/* Action 2: Update Status Workflow */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-teal-600" />
              Update Complaint Status
            </h3>

            <form onSubmit={handleStatusChange} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="Submitted">Submitted (Pending)</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved (Fixed)</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Reopened">Reopened</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason or Status Note {newStatus === 'Rejected' || newStatus === 'Reopened' ? '*' : '(Optional)'}
                </label>
                <textarea
                  required={newStatus === 'Rejected' || newStatus === 'Reopened'}
                  rows={3}
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder={
                    newStatus === 'Rejected'
                      ? 'Mandatory: State reason for rejection...'
                      : newStatus === 'Reopened'
                      ? 'Mandatory: State reason for reopening...'
                      : 'Diagnostic details or resolution notes...'
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={updatingStatus}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors disabled:opacity-50"
              >
                {updatingStatus ? 'Updating...' : `Set as ${newStatus}`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
