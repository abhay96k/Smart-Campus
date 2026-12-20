import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Heart, ExternalLink, HelpCircle } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 no-print mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="font-bold text-white text-sm">Smart Campus Connect</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Centralized platform for campus maintenance issue resolution and community-powered lost-and-found recovery.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-teal-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              All Campus Systems Operational
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-3">
              Complaints Portal
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/student/complaints/new" className="hover:text-teal-400 transition-colors">
                  Submit Facility Issue
                </Link>
              </li>
              <li>
                <Link to="/student/complaints" className="hover:text-teal-400 transition-colors">
                  Track Resolution Progress
                </Link>
              </li>
              <li>
                <span className="text-slate-400">Emergency Hotlines: Ext 100</span>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-3">
              Lost & Found
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/lost-found" className="hover:text-teal-400 transition-colors">
                  Browse Active Listings
                </Link>
              </li>
              <li>
                <Link to="/lost-found/report" className="hover:text-teal-400 transition-colors">
                  Report Lost / Found Item
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-400 transition-colors">
                  Claim Verification Process
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-3">
              Platform & Security
            </h4>
            <p className="text-slate-400 leading-relaxed mb-3">
              Engineered with end-to-end role authorization, private claims verification, and audit logs.
            </p>
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>Role-Protected Architecture</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-center sm:text-left">
            &copy; {new Date().getFullYear()} Smart Campus Connect. Designed for students, staff, and faculty.
          </p>
          <div className="flex items-center gap-6 text-slate-400">
            <Link to="/about" className="hover:text-white transition-colors">
              About Project
            </Link>
            <Link to="/lost-found" className="hover:text-white transition-colors">
              Directory
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
