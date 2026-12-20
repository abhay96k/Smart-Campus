import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';
import {
  Building2,
  FileText,
  Search,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Shield,
  PlusCircle,
  BarChart3,
  Users,
  Settings,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isStrictAdmin, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const linkClass = (path) =>
    `text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
      isActive(path)
        ? 'bg-teal-50 text-teal-800 font-bold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  const mobileLinkClass = (path) =>
    `text-sm font-medium px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-3 ${
      isActive(path)
        ? 'bg-teal-500/10 text-teal-700 font-bold'
        : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to={
              isAuthenticated
                ? isAdmin
                  ? '/admin/dashboard'
                  : '/student/dashboard'
                : '/'
            }
            className="flex items-center gap-2.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-900 to-teal-900 flex items-center justify-center text-teal-400 shadow-sm shadow-teal-900/10 group-hover:scale-105 transition-transform">
              <Building2 className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <span className="font-extrabold text-slate-900 text-base tracking-tight leading-none block">
                Smart Campus
              </span>
              <span className="text-[10px] font-bold text-teal-600 tracking-wider uppercase leading-none">
                Connect
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {!isAuthenticated && (
              <>
                <Link to="/" className={linkClass('/')}>
                  Home
                </Link>
                <Link to="/about" className={linkClass('/about')}>
                  About
                </Link>
                <Link to="/lost-found" className={linkClass('/lost-found')}>
                  <Search className="w-3.5 h-3.5 text-teal-600" />
                  Lost & Found
                </Link>
              </>
            )}

            {/* Student Navigation Links */}
            {isAuthenticated && !isAdmin && (
              <>
                <Link to="/student/dashboard" className={linkClass('/student/dashboard')}>
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard
                </Link>
                <Link to="/student/complaints/new" className={linkClass('/student/complaints/new')}>
                  <PlusCircle className="w-3.5 h-3.5 text-teal-600" />
                  New Complaint
                </Link>
                <Link to="/student/complaints" className={linkClass('/student/complaints')}>
                  <FileText className="w-3.5 h-3.5" />
                  My Complaints
                </Link>
                <Link to="/lost-found" className={linkClass('/lost-found')}>
                  <Search className="w-3.5 h-3.5" />
                  Lost & Found
                </Link>
              </>
            )}

            {/* Admin / Staff Navigation Links */}
            {isAuthenticated && isAdmin && (
              <>
                <Link to="/admin/dashboard" className={linkClass('/admin/dashboard')}>
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Overview
                </Link>
                <Link to="/admin/complaints" className={linkClass('/admin/complaints')}>
                  <FileText className="w-3.5 h-3.5" />
                  All Complaints
                </Link>
                <Link to="/admin/lost-found" className={linkClass('/admin/lost-found')}>
                  <Search className="w-3.5 h-3.5" />
                  Lost & Found
                </Link>
                <Link to="/admin/analytics" className={linkClass('/admin/analytics')}>
                  <BarChart3 className="w-3.5 h-3.5" />
                  Analytics
                </Link>
                {isStrictAdmin && (
                  <Link to="/admin/users" className={linkClass('/admin/users')}>
                    <Users className="w-3.5 h-3.5" />
                    Users
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="text-xs font-bold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl shadow-xs hover:shadow transition-all"
                >
                  Student Register
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                {/* Notifications link */}
                <Link
                  to={isAdmin ? '/admin/notifications' : '/student/notifications'}
                  className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                  )}
                </Link>

                {/* Role badge and User info */}
                <Link
                  to={isAdmin ? '/admin/settings' : '/student/profile'}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-100 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[100px]">
                      {user?.name?.split(' ')[0]}
                    </p>
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                        user?.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : user?.role === 'staff'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-teal-100 text-teal-700'
                      }`}
                    >
                      {user?.role}
                    </span>
                  </div>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="flex md:hidden items-center gap-2">
            {isAuthenticated && (
              <Link
                to={isAdmin ? '/admin/notifications' : '/student/notifications'}
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2">
          {!isAuthenticated ? (
            <div className="space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/')}
              >
                Home
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/about')}
              >
                About
              </Link>
              <Link
                to="/lost-found"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileLinkClass('/lost-found')}
              >
                Lost & Found Directory
              </Link>
              <div className="pt-3 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-slate-200 font-bold text-sm text-slate-800"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-teal-600 text-white font-bold text-sm shadow-xs"
                >
                  Student Register
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-3 py-2 mb-2 bg-slate-50 rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                  {user?.role}
                </span>
              </div>

              {!isAdmin ? (
                <>
                  <Link
                    to="/student/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/student/dashboard')}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/student/complaints/new"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/student/complaints/new')}
                  >
                    <PlusCircle className="w-4 h-4 text-teal-600" />
                    Submit New Complaint
                  </Link>
                  <Link
                    to="/student/complaints"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/student/complaints')}
                  >
                    <FileText className="w-4 h-4" />
                    My Complaints
                  </Link>
                  <Link
                    to="/lost-found"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/lost-found')}
                  >
                    <Search className="w-4 h-4" />
                    Lost & Found
                  </Link>
                  <Link
                    to="/lost-found/report"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/lost-found/report')}
                  >
                    <PlusCircle className="w-4 h-4" />
                    Report Lost/Found Item
                  </Link>
                  <Link
                    to="/student/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/student/profile')}
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/admin/dashboard')}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Admin Overview
                  </Link>
                  <Link
                    to="/admin/complaints"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/admin/complaints')}
                  >
                    <FileText className="w-4 h-4" />
                    Manage Complaints
                  </Link>
                  <Link
                    to="/admin/lost-found"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/admin/lost-found')}
                  >
                    <Search className="w-4 h-4" />
                    Lost & Found Items
                  </Link>
                  <Link
                    to="/admin/analytics"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/admin/analytics')}
                  >
                    <BarChart3 className="w-4 h-4" />
                    Reports & Analytics
                  </Link>
                  {isStrictAdmin && (
                    <Link
                      to="/admin/users"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileLinkClass('/admin/users')}
                    >
                      <Users className="w-4 h-4" />
                      User Directory
                    </Link>
                  )}
                  <Link
                    to="/admin/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileLinkClass('/admin/settings')}
                  >
                    <Settings className="w-4 h-4" />
                    Campus Settings
                  </Link>
                </>
              )}

              <div className="pt-3 border-t border-slate-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 text-rose-700 font-bold text-sm hover:bg-rose-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
