import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext.jsx';
import {
  Bell,
  CheckCircle,
  FileText,
  Search,
  CheckCheck,
  Calendar,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState.jsx';

export const NotificationsPage = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const handleNotificationClick = async (n) => {
    if (!n.isRead) {
      await markAsRead(n._id);
    }
    if (n.link) {
      navigate(n.link);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-teal-600" />
            Notifications & Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Stay updated on your complaint resolution progress and lost-and-found claims
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs self-start"
          >
            <CheckCheck className="w-4 h-4 text-teal-600" />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications right now"
          description="You will receive alerts here when facility technicians are dispatched, status changes occur, or potential matches are found."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => handleNotificationClick(n)}
              className={`p-5 transition-colors cursor-pointer flex items-start gap-4 ${
                !n.isRead ? 'bg-teal-50/40 hover:bg-teal-50/60' : 'hover:bg-slate-50'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  n.type === 'complaint'
                    ? 'bg-blue-100 text-blue-700'
                    : n.type === 'lost_found' || n.type === 'claim'
                    ? 'bg-teal-100 text-teal-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {n.type === 'complaint' ? (
                  <FileText className="w-5 h-5" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    {n.title}
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
                    )}
                  </h4>
                  <span className="text-[11px] text-slate-400 shrink-0 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>

                {n.link && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-600 mt-2">
                    View details <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
