import React, { useState } from 'react';
import { useNotifications } from '../../context/NotificationContext.jsx';
import {
  Settings,
  Building,
  Clock,
  Shield,
  Save,
  CheckCircle2,
  AlertCircle,
  Server,
  Smartphone,
} from 'lucide-react';

export const AdminSettings = () => {
  const { showToast } = useNotifications();

  const [slaTargetHours, setSlaTargetHours] = useState('48');
  const [repeatWindowDays, setRepeatWindowDays] = useState('30');
  const [requirePhoto, setRequirePhoto] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const [buildings, setBuildings] = useState([
    'Engineering Block B',
    'Science Complex',
    'Central Library',
    'Student Activity Center',
    'Dining Hall / Cafeteria',
    'Gymnasium & Sports Complex',
    'Hostel Block A',
    'Hostel Block B',
    'Main Administrative Block',
    'Auditorium',
  ]);
  const [newBuilding, setNewBuilding] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    showToast('Campus system settings saved successfully!', 'success');
  };

  const handleAddBuilding = (e) => {
    e.preventDefault();
    if (!newBuilding.trim()) return;
    if (buildings.includes(newBuilding.trim())) {
      showToast('Building already exists in list', 'error');
      return;
    }
    setBuildings([...buildings, newBuilding.trim()]);
    setNewBuilding('');
    showToast('Campus building added', 'success');
  };

  const handleRemoveBuilding = (bToRemove) => {
    setBuildings(buildings.filter((b) => b !== bToRemove));
    showToast('Campus building removed', 'info');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-teal-600" />
          Campus System Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Configure facilities management parameters, location registry, and SLA thresholds
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Campus Buildings (1 col) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Building className="w-4 h-4 text-teal-600" />
              Campus Locations ({buildings.length})
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Active buildings and facility zones available in complaint and lost-and-found dropdowns
          </p>

          <form onSubmit={handleAddBuilding} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newBuilding}
              onChange={(e) => setNewBuilding(e.target.value)}
              placeholder="Add new building..."
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-xs"
            >
              Add
            </button>
          </form>

          <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1 divide-y divide-slate-100 text-xs">
            {buildings.map((b) => (
              <div key={b} className="pt-1.5 flex items-center justify-between text-slate-700 group">
                <span className="font-medium">{b}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveBuilding(b)}
                  className="text-slate-400 hover:text-rose-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity p-1"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: SLA & Configuration (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSaveSettings}
            className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6"
          >
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Clock className="w-5 h-5 text-teal-600" />
              Service Level Agreement (SLA) & Repeat Rules
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Resolution SLA (Hours)
                </label>
                <input
                  type="number"
                  value={slaTargetHours}
                  onChange={(e) => setSlaTargetHours(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Complaints exceeding this duration are flagged overdue
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Repeat Detection Window (Days)
                </label>
                <input
                  type="number"
                  value={repeatWindowDays}
                  onChange={(e) => setRepeatWindowDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Lookback window for recurring issues in same location
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                />
                <span className="font-semibold">
                  Enable automatic dispatcher notifications when high-priority complaints are reported
                </span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requirePhoto}
                  onChange={(e) => setRequirePhoto(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                />
                <span className="font-semibold">
                  Require photo evidence for Urgent electrical complaints
                </span>
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Settings
              </button>
            </div>
          </form>

          {/* System Diagnostics Box */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 space-y-4">
            <h4 className="font-bold text-sm text-teal-400 flex items-center gap-2">
              <Server className="w-4 h-4" /> System Health Diagnostics
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px]">API Server</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Online (Port 5000)
                </span>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px]">Database Engine</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mongoose Connected
                </span>
              </div>

              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px]">PWA Worker</span>
                <span className="font-bold text-teal-400 flex items-center gap-1.5 mt-0.5">
                  <Smartphone className="w-3.5 h-3.5" /> Ready & Installable
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
