import React from 'react';
import { Building2, ShieldCheck, HelpCircle, CheckCircle, Smartphone, Award } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
          <Building2 className="w-3.5 h-3.5" />
          Campus Infrastructure & Student Services
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About Smart Campus Connect
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Smart Campus Connect is an all-in-one digital utility engineered for higher education institutions. We modernize maintenance accountability and simplify lost item recovery.
        </p>
      </div>

      {/* Core Objectives */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-teal-600" />
          Project Vision & Pillars
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900">Eliminating Information Silos</h3>
            <p className="leading-relaxed">
              Campus complaints often get lost in email inboxes or paper notebooks. Our system logs every report with a unique tracking code (CMP-XXXXX) and records every status change with exact timestamps and staff accountability.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-900">Privacy-First Belonging Recovery</h3>
            <p className="leading-relaxed">
              Unlike public bulletin boards or social media groups where student phone numbers and sensitive photos are publicly displayed, our platform handles claims securely in-app without leaking personal identifying information.
            </p>
          </div>
        </div>
      </div>

      {/* Architecture Highlights */}
      <div className="bg-slate-900 text-white p-8 rounded-2xl space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2 text-teal-400">
          <ShieldCheck className="w-5 h-5" />
          Security & Engineering Integrity
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
            <h4 className="font-bold text-white text-sm mb-1">Server Role Gating</h4>
            <p>Admin privileges are enforced strictly on the backend. Public registration is restricted to student accounts only.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
            <h4 className="font-bold text-white text-sm mb-1">PWA Offline Safety</h4>
            <p>Static application assets are cached safely, while private user tokens and complaint records are never leaked to offline caches.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
            <h4 className="font-bold text-white text-sm mb-1">Repeat Issue Engine</h4>
            <p>Automated checks cross-reference location and category to detect recurring infrastructure failures across campus.</p>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-teal-600" />
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h4 className="font-bold text-sm text-slate-800 mb-1">How do I track my complaint?</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Log in to your student dashboard and open "My Complaints". Click on any complaint card to view its timeline, assigned technician, and status history.
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h4 className="font-bold text-sm text-slate-800 mb-1">Can I resolve my own complaint?</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              No. In order to ensure quality maintenance standards, only authorized maintenance staff or administrators can mark a complaint as Resolved.
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h4 className="font-bold text-sm text-slate-800 mb-1">How do I prove ownership of a lost item?</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              When viewing an item in the Lost & Found directory, click "Submit Claim". Provide distinguishing details (e.g. serial numbers, wallpaper, stickers, or receipts). The finder or campus security will verify your details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
