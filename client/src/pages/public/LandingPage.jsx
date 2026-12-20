import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Wrench,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building,
  Smartphone,
  ArrowRight,
  Sparkles,
  Layers,
  AlertTriangle,
} from 'lucide-react';

export const LandingPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 sm:pt-20 pb-16 bg-gradient-to-b from-white via-slate-50 to-slate-100/60 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>Next-Gen Campus Facilities & Recovery System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              One platform for campus <span className="text-teal-600">maintenance</span> and{' '}
              <span className="text-slate-800">lost belongings</span>.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Smart Campus Connect empowers students and staff to quickly report broken facilities, track real-time resolution progress, and recover lost campus items safely with verified claims.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {isAuthenticated ? (
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/student/dashboard'}
                  className="px-6 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-700/20 flex items-center gap-2 transition-all hover:-translate-y-0.5"
                >
                  Go to Your Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="px-6 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-700/20 flex items-center gap-2 transition-all hover:-translate-y-0.5"
                  >
                    Get Started as Student
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/lost-found"
                    className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-sm shadow-xs flex items-center gap-2 transition-all"
                  >
                    <Search className="w-4 h-4 text-teal-600" />
                    Browse Lost & Found
                  </Link>
                </>
              )}
            </div>

            {/* Quick Demo Credentials Info */}
            <div className="mt-8 p-4 bg-white/90 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-xs max-w-xl mx-auto text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Fast Demo Access:
                </span>
                <Link
                  to="/login"
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 hover:underline"
                >
                  Log In Now &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-semibold text-slate-800 block">Student Demo:</span>
                  <span className="font-mono text-[11px] text-slate-500">student.alex@campus.edu</span>
                  <div className="font-mono text-[11px] text-slate-400">Pass: Password@123</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-semibold text-slate-800 block">Admin / Staff Demo:</span>
                  <span className="font-mono text-[11px] text-slate-500">admin@campus.edu</span>
                  <div className="font-mono text-[11px] text-slate-400">Pass: Password@123</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Pillars Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Two Critical Campus Problems. One Unified System.
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Built from scratch to replace chaotic WhatsApp groups, lost noticeboards, and untracked paper complaints.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Pillar 1: Maintenance Complaints */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Wrench className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Transparent Maintenance Tracking
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Never wonder if your complaint was seen. Every report receives an audit trail from submission, staff assignment, in-progress diagnostics to verified completion.
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Repeat Issue Detection flags recurring location bottlenecks.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Photo uploads and room-level precise location tagging.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Full status audit trail with staff timestamp notes.</span>
              </li>
            </ul>
            <Link
              to="/student/complaints/new"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 hover:text-teal-700 group-hover:translate-x-1 transition-all"
            >
              Report a maintenance problem &rarr;
            </Link>
          </div>

          {/* Pillar 2: Lost and Found */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Smart Lost & Found Community
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Report lost or found items with photos and location tags. Our smart matching algorithm automatically flags potential matches between lost and found listings.
            </p>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Smart keyword & location match suggestions.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Secure in-app claim verification protects private student info.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                <span>Official return confirmation logs with verified owner receipt.</span>
              </li>
            </ul>
            <Link
              to="/lost-found"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 hover:text-teal-700 group-hover:translate-x-1 transition-all"
            >
              Browse active campus items &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="bg-slate-900 text-white py-16 sm:py-20 rounded-3xl max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-400 block mb-2">
            Simple 3-Step Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            How Smart Campus Connect Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-extrabold text-base mb-4">
              1
            </div>
            <h4 className="font-bold text-base text-white mb-2">Quick Report</h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Submit a maintenance complaint with photo and building location, or post a lost/found listing in under a minute.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-extrabold text-base mb-4">
              2
            </div>
            <h4 className="font-bold text-base text-white mb-2">Smart Action & Matching</h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Complaints are dispatched to staff. Lost and found entries are cross-referenced to alert you of potential matches.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-extrabold text-base mb-4">
              3
            </div>
            <h4 className="font-bold text-base text-white mb-2">Resolution & Return</h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Receive status updates directly in your dashboard. Claims are verified securely before items are marked returned.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Badges Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-center">
            <Smartphone className="w-6 h-6 text-teal-600 mx-auto mb-2" />
            <p className="font-bold text-sm text-slate-800">Installable PWA</p>
            <p className="text-xs text-slate-500 mt-1">Works on mobile home screens with offline support</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-center">
            <ShieldCheck className="w-6 h-6 text-teal-600 mx-auto mb-2" />
            <p className="font-bold text-sm text-slate-800">Zero Privacy Leaks</p>
            <p className="text-xs text-slate-500 mt-1">Student phone numbers & IDs remain protected</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-center">
            <AlertTriangle className="w-6 h-6 text-teal-600 mx-auto mb-2" />
            <p className="font-bold text-sm text-slate-800">Repeat Issue Alerts</p>
            <p className="text-xs text-slate-500 mt-1">Detects frequent failures at recurring locations</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 text-center">
            <Clock className="w-6 h-6 text-teal-600 mx-auto mb-2" />
            <p className="font-bold text-sm text-slate-800">Real Resolution SLA</p>
            <p className="text-xs text-slate-500 mt-1">Computes mean and median resolution time</p>
          </div>
        </div>
      </section>
    </div>
  );
};
