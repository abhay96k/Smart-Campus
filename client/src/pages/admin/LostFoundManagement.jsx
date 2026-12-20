import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import {
  PackageSearch,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  MapPin,
  Eye,
  FileCheck,
} from 'lucide-react';

export const LostFoundManagement = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const { showToast } = useNotifications();

  const fetchItems = async () => {
    setLoading(true);
    try {
      let query = `/lost-found?limit=50`;
      if (type !== 'All') query += `&type=${type}`;
      if (status !== 'All') query += `&status=${status}`;
      if (category !== 'All') query += `&category=${category}`;
      if (search.trim()) query += `&search=${encodeURIComponent(search.trim())}`;

      const res = await api.get(query);
      if (res.success) {
        setItems(res.items || []);
      }
    } catch (err) {
      console.error('Failed to load items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [type, status, category]);

  useEffect(() => {
    const timer = setTimeout(fetchItems, 250);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <PackageSearch className="w-6 h-6 text-teal-600" />
            Lost & Found Items Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Campus-wide registry of reported lost belongings, found items, and ownership claims
          </p>
        </div>

        <Link
          to="/lost-found/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors self-start sm:self-auto"
        >
          Add New Listing
        </Link>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items, place, ID..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </div>

          <div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Types</option>
              <option value="Lost">Lost Items Only</option>
              <option value="Found">Found Items Only</option>
            </select>
          </div>

          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Claimed">Claimed / Reviewing</option>
              <option value="Returned">Returned to Owner</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Documents/IDs">Documents/IDs</option>
              <option value="Keys">Keys</option>
              <option value="Accessories/Bags">Accessories/Bags</option>
              <option value="Books/Notes">Books/Notes</option>
              <option value="Clothing">Clothing</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Items Table */}
      {loading ? (
        <LoadingSpinner text="Loading item inventory..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No lost & found records found"
          description="Try clearing your search query or selecting a different status filter."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Item ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Name & Details</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700 whitespace-nowrap">
                      {item.itemId}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-black px-2.5 py-0.5 rounded-full text-[10px] ${
                          item.type === 'Lost'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <Link
                        to={`/lost-found/${item._id}`}
                        className="font-bold text-slate-900 hover:text-teal-600 block line-clamp-1 transition-colors"
                      >
                        {item.name}
                      </Link>
                      <span className="text-slate-400 text-[11px] line-clamp-1">
                        {item.description}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {item.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {item.location}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(item.dateLostOrFound).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Link
                        to={`/lost-found/${item._id}`}
                        className="inline-flex items-center gap-1 py-1 px-3 rounded-lg bg-slate-900 text-white font-bold text-[11px] hover:bg-slate-800 transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        Inspect & Verify
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
