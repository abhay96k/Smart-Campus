import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';

// Common Components
import { Navbar } from './components/common/Navbar.jsx';
import { Footer } from './components/common/Footer.jsx';
import { ToastContainer } from './components/common/Toast.jsx';
import { OfflineBanner } from './components/common/OfflineBanner.jsx';
import { InstallPrompt } from './components/common/InstallPrompt.jsx';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';

// Public Pages
import { LandingPage } from './pages/public/LandingPage.jsx';
import { AboutPage } from './pages/public/AboutPage.jsx';
import { LoginPage } from './pages/public/LoginPage.jsx';
import { RegisterPage } from './pages/public/RegisterPage.jsx';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard.jsx';
import { SubmitComplaint } from './pages/student/SubmitComplaint.jsx';
import { MyComplaints } from './pages/student/MyComplaints.jsx';
import { ComplaintDetails } from './pages/student/ComplaintDetails.jsx';
import { ProfilePage } from './pages/student/ProfilePage.jsx';
import { NotificationsPage } from './pages/student/NotificationsPage.jsx';

// Lost & Found Pages
import { LostFoundListings } from './pages/lostfound/LostFoundListings.jsx';
import { ReportItem } from './pages/lostfound/ReportItem.jsx';
import { ItemDetails } from './pages/lostfound/ItemDetails.jsx';

// Admin / Staff Pages
import { AdminDashboard } from './pages/admin/AdminDashboard.jsx';
import { AllComplaints } from './pages/admin/AllComplaints.jsx';
import { AdminComplaintDetails } from './pages/admin/AdminComplaintDetails.jsx';
import { LostFoundManagement } from './pages/admin/LostFoundManagement.jsx';
import { UserManagement } from './pages/admin/UserManagement.jsx';
import { AnalyticsReports } from './pages/admin/AnalyticsReports.jsx';
import { AdminSettings } from './pages/admin/AdminSettings.jsx';

// Not Found
import { NotFoundPage } from './pages/NotFoundPage.jsx';

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
            <OfflineBanner />
            <Navbar />

            <main className="flex-1">
              <Routes>
                {/* Public Pages */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/lost-found" element={<LostFoundListings />} />
                <Route path="/lost-found/:id" element={<ItemDetails />} />

                {/* Student Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                  <Route path="/student/dashboard" element={<StudentDashboard />} />
                  <Route path="/student/complaints/new" element={<SubmitComplaint />} />
                  <Route path="/student/complaints" element={<MyComplaints />} />
                  <Route path="/student/complaints/:id" element={<ComplaintDetails />} />
                  <Route path="/lost-found/report" element={<ReportItem />} />
                  <Route path="/student/notifications" element={<NotificationsPage />} />
                  <Route path="/student/profile" element={<ProfilePage />} />
                </Route>

                {/* Staff & Admin Protected Routes */}
                <Route element={<ProtectedRoute allowedRoles={['staff', 'admin']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/complaints" element={<AllComplaints />} />
                  <Route path="/admin/complaints/:id" element={<AdminComplaintDetails />} />
                  <Route path="/admin/lost-found" element={<LostFoundManagement />} />
                  <Route path="/admin/analytics" element={<AnalyticsReports />} />
                  <Route path="/admin/notifications" element={<NotificationsPage />} />
                  <Route path="/admin/settings" element={<AdminSettings />} />
                </Route>

                {/* Strict Admin Only Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route path="/admin/users" element={<UserManagement />} />
                </Route>

                {/* Catch-all 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>

            <Footer />
            <ToastContainer />
            <InstallPrompt />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
