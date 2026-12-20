import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import {
  FileText,
  Search,
  Filter,
  Download,
  UserCheck,
  Edit3,
  Calendar,
  AlertTriangle,
  MapPin,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
} from 'lucide-react';

export const AllComplaints = () => {
  const { showToast } = useNotifications();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [isRepeated, setIsRepeated] = useState(false);

  // Staff members list for assignment modal
  const [staffList, setStaffList] = useState([]);
  const [assignModalComplaint, setAssignModalComplaint] = useState(null);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignPriority, setAssignPriority] = useState('Medium');
  const [assignNote, setAssignNote] = useState('');
  const [submittingAssign, setSubmittingAssign] = useState(false);

  // Status update modal
  const [statusModalComplaint, setStatusModalComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState('In Progress');
  const [statusReason, setStatusReason] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState(false);

  // CSV export state
  const [exporting, setExporting] = useState(false);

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
  const priorities = ['All', 'Low', 'Medium', 'High', 'Urgent'];

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      let query = `/complaints?page=${page}&limit=12`;
      if (category !== 'All') query += `&category=${category}`;
      if (status !== 'All') query += `&status=${status}`;
      if (priority !== 'All') query += `&priority=${priority}`;
      if (isRepeated) query += `&isRepeated=true`;
      if (search.trim()) query += `&search=${encodeURIComponent(search.trim())}`;

      const res = await api.get(query);
      if (res.success) {
        setComplaints(res.complaints || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [page, category, status, priority, isRepeated]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchComplaints();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load staff list for assignments
  useEffect(() => {
    const loadStaff = async () => {
      try {
        const res = await api.get('/users/staff');
        if (res.success) {
          setStaffList(res.staff || []);
        }
      } catch (err) {
        console.warn('Failed to load staff list:', err);
      }
    };
    loadStaff();
  }, []);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      await api.downloadCSV('/dashboard/export/complaints', `campus-complaints-${Date.now()}.csv`);
      showToast('Complaints report exported successfully', 'success');
    } catch (err) {
      showToast('Failed to export CSV report', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModalComplaint) return;

    setSubmittingAssign(true);
    try {
      const res = await api.patch(`/complaints/${assignModalComplaint._id}/assign`, {
        staffId: selectedStaffId || null,
        priority: assignPriority,
        note: assignNote,
      });
      if (res.success) {
        showToast('Staff member assigned successfully!', 'success');
        setAssignModalComplaint(null);
        fetchComplaints();
      }
    } catch (err) {
      showToast(err.message || 'Failed to assign staff.', 'error');
    } finally {
      setSubmittingAssign(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusModalComplaint) return;

    if ((newStatus === 'Rejected' || newStatus === 'Reopened') && !statusReason.trim()) {
      showToast(`A reason is required when marking a complaint as ${newStatus}.`, 'error');
      return;
    }

    setSubmittingStatus(true);
    try {
      const res = await api.patch(`/complaints/${statusModalComplaint._id}/status`, {
        status: newStatus,
        reasonOrNote: statusReason,
      });
      if (res.success) {
        showToast(`Complaint status changed to ${newStatus}`, 'success');
        setStatusModalComplaint(null);
        setStatusReason('');
        fetchComplaints();
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    } finally {
      setSubmittingStatus(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-teal-600" />
            Campus Maintenance Complaints
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage student reports, dispatch facility technicians, and track status audit logs
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors self-start sm:self-auto disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-teal-400" />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, title, description, place..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </div>

          {/* Status */}
          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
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

          {/* Category */}
          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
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

          {/* Priority */}
          <div>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Priorities</option>
              {priorities.filter((p) => p !== 'All').map((p) => (
                <option key={p} value={p}>
                  Priority: {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Checkbox for Repeated Issues */}
        <div className="flex items-center gap-2 pt-1 text-xs text-slate-700">
          <input
            type="checkbox"
            id="repeatCheckbox"
            checked={isRepeated}
            onChange={(e) => {
              setIsRepeated(e.target.checked);
              setPage(1);
            }}
            className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
          />
          <label htmlFor="repeatCheckbox" className="font-semibold cursor-pointer">
            Show only flagged repeated issues (hotspots)
          </label>
        </div>
      </div>

      {/* Complaints Table */}
      {loading ? (
        <LoadingSpinner text="Fetching complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No complaints match current filters"
          description="Try clearing your filters or search keywords to view other records."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Complaint ID</th>
                  <th className="py-3 px-4">Title & Description</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700 whitespace-nowrap">
                      {c.complaintId}
                      {c.isRepeatedIssue && (
                        <span className="block text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-1 py-0.2 rounded w-max mt-0.5 border border-amber-200">
                          Repeat ({c.repeatCount})
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <Link
                        to={`/admin/complaints/${c._id}`}
                        className="font-bold text-slate-900 hover:text-teal-600 block line-clamp-1 transition-colors"
                      >
                        {c.title}
                      </Link>
                      <span className="text-slate-400 text-[11px] line-clamp-1">
                        Reported by {c.reporter?.name || 'Student'} ({c.reporter?.department || 'CS'})
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      <span className="font-medium block">{c.location}</span>
                      {c.roomNumber && (
                        <span className="text-[10px] text-slate-400">Room {c.roomNumber}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/60">
                        {c.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge priority={c.priority} />
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={c.status} />
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      {c.assignedTo ? (
                        <span className="font-bold text-slate-800">{c.assignedTo.name}</span>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        onClick={() => {
                          setAssignModalComplaint(c);
                          setSelectedStaffId(c.assignedTo?._id || '');
                          setAssignPriority(c.priority);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                        title="Assign Staff"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          setStatusModalComplaint(c);
                          setNewStatus(c.status);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                        title="Change Status"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        to={`/admin/complaints/${c._id}`}
                        className="inline-block py-1 px-2 rounded-lg bg-slate-900 text-white font-bold text-[11px] hover:bg-slate-800 transition-colors"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {(page - 1) * 12 + 1} to {Math.min(page * 12, total)} of {total} complaints
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-slate-700 px-2">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Assign Staff */}
      <Modal
        isOpen={!!assignModalComplaint}
        onClose={() => setAssignModalComplaint(null)}
        title={`Assign Complaint ${assignModalComplaint?.complaintId}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <p className="text-xs font-bold text-slate-800 mb-1">{assignModalComplaint?.title}</p>
            <p className="text-[11px] text-slate-500">
              {assignModalComplaint?.location} &bull; {assignModalComplaint?.category}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Staff Technician *
            </label>
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">-- Unassigned --</option>
              {staffList.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.department || s.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Priority Override</label>
            <select
              value={assignPriority}
              onChange={(e) => setAssignPriority(e.target.value)}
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
              Assignment Note (Optional)
            </label>
            <textarea
              rows={2}
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="e.g. Please bring extra HDMI adapters and power testing multimeter."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignModalComplaint(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAssign}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
            >
              {submittingAssign ? 'Saving...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Update Status */}
      <Modal
        isOpen={!!statusModalComplaint}
        onClose={() => setStatusModalComplaint(null)}
        title={`Update Status & History for ${statusModalComplaint?.complaintId}`}
      >
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Select New Status *</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="Submitted">Submitted (Pending)</option>
              <option value="In Progress">In Progress (Active fix)</option>
              <option value="Resolved">Resolved (Completed)</option>
              <option value="Rejected">Rejected</option>
              <option value="Reopened">Reopened</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Audit Note / Reason {newStatus === 'Rejected' || newStatus === 'Reopened' ? '*' : '(Optional)'}
            </label>
            <textarea
              required={newStatus === 'Rejected' || newStatus === 'Reopened'}
              rows={3}
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
              placeholder={
                newStatus === 'Rejected'
                  ? 'Mandatory: Explain reason for rejection (e.g. invalid report, duplicate, not campus property)...'
                  : newStatus === 'Reopened'
                  ? 'Mandatory: Explain why this issue was reopened...'
                  : 'Add details about action taken or technician diagnosis...'
              }
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setStatusModalComplaint(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingStatus}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
            >
              {submittingStatus ? 'Updating...' : 'Save Status Update'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
