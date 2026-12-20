import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/api.js';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import {
  Search,
  PlusCircle,
  MapPin,
  Calendar,
  Filter,
  PackageSearch,
  Sparkles,
  Tag,
  ArrowRight,
  Eye,
} from 'lucide-react';

export const LostFoundListings = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All'); // All, Lost, Found
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  const categories = [
    'All',
    'Electronics',
    'Documents/IDs',
    'Keys',
    'Accessories/Bags',
    'Books/Notes',
    'Clothing',
    'Other',
  ];

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        let query = `/lost-found?limit=50`;
        if (type !== 'All') query += `&type=${type}`;
        if (category !== 'All') query += `&category=${category}`;
        if (status !== 'All') query += `&status=${status}`;
        if (search.trim()) query += `&search=${encodeURIComponent(search.trim())}`;

        const res = await api.get(query);
        if (res.success) {
          setItems(res.items || []);
        }
      } catch (err) {
        console.error('Failed to fetch lost & found items:', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchItems, 250);
    return () => clearTimeout(timer);
  }, [type, category, status, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-2">
            <PackageSearch className="w-3.5 h-3.5" />
            Campus Lost & Found Directory
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Lost & Found Items
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Search active campus reports, submit claim requests, or post a found item.
          </p>
        </div>

        <Link
          to="/lost-found/report"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-teal-700/20 transition-all shrink-0 hover:-translate-y-0.5"
        >
          <PlusCircle className="w-4 h-4" />
          Report Lost or Found Item
        </Link>
      </div>

      {/* Tabs & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        {/* Type Toggle Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          {['All', 'Lost', 'Found'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                type === t
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t === 'All' ? 'All Listings' : `${t} Items`}
            </button>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name, description, place..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </div>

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

          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Claimed">Claimed / Under Review</option>
              <option value="Returned">Returned to Owner</option>
            </select>
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <LoadingSpinner text="Searching lost & found reports..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No lost & found listings found"
          description="Try broadening your category filter or search keywords."
          actionText="Report an Item"
          actionLink="/lost-found/report"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Link
              key={item._id}
              to={`/lost-found/${item._id}`}
              className="bg-white rounded-2xl border border-slate-200/80 hover:border-teal-300 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Photo or Placeholder */}
                <div className="relative h-44 bg-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-100">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <PackageSearch className="w-10 h-10 mb-1" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider">
                        No Photo Attached
                      </span>
                    </div>
                  )}

                  {/* Type Badge Floating */}
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-black shadow-xs ${
                      item.type === 'Lost'
                        ? 'bg-rose-600 text-white'
                        : 'bg-teal-600 text-white'
                    }`}
                  >
                    {item.type.toUpperCase()}
                  </span>

                  {/* Status Badge Floating */}
                  <div className="absolute top-3 right-3 shadow-xs">
                    <StatusBadge status={item.status} />
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span className="font-mono font-bold text-slate-500">{item.itemId}</span>
                    <span className="font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                      {item.category}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 group-hover:text-teal-600 transition-colors line-clamp-1">
                    {item.name}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Bottom metadata */}
              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1.5 truncate max-w-[180px]">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{item.location}</span>
                </span>
                <span className="flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.dateLostOrFound).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
