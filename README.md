# Smart Campus Connect

> **Centralized Campus Maintenance Tracking & Community-Powered Lost-and-Found Recovery Platform**

Smart Campus Connect is a full-stack Progressive Web App (PWA) engineered for colleges and universities. It eliminates communication silos and paper logs by providing two core services:

1. **Campus Maintenance Complaint Tracking:** A transparent, role-governed workflow for reporting, dispatching, and verifying facility repairs with automated repeat-issue bottleneck detection and complete status audit trails.
2. **Smart Lost-and-Found Recovery:** A privacy-first campus registry that algorithmically matches lost and found reports and handles ownership claims through in-app verification without leaking student personal details.

---

## 🚀 Key Highlights & Features

- **Progressive Web App (PWA):** Installable on iOS/Android home screens and desktops with offline static asset caching and an offline banner.
- **Role-Based Authorization:** Secure server-enforced role gating (`student`, `staff`, `admin`) with JWT tokens and bcrypt password hashing. Public registration creates student accounts only.
- **Repeat Issue Bottleneck Engine:** Automatically cross-references reported locations and categories over a 30-day window to identify chronic infrastructure failures.
- **Privacy-First In-App Claims:** Student phone numbers, emails, and sensitive details are concealed from public listings; ownership claims are verified through structured proof submission.
- **Audit Trails & SLAs:** Every status change (`Submitted` → `In Progress` → `Resolved` / `Rejected` / `Reopened`) logs the authorized staff identity, timestamp, and mandatory reason. Calculates real mean and median resolution turnaround time from database records.
- **Interactive Recharts Analytics:** Visual breakdown of complaint volume by category, status pipeline, hotspot locations, and one-click CSV report export.
- **Zero-Friction Dev Database:** Works with **MongoDB Atlas** in production and seamlessly auto-spawns an in-memory database with pre-seeded demo records for local development.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS, React Router v7, Lucide Icons, Recharts |
| **PWA** | Web App Manifest, Service Worker (`sw.js`), Offline fallback |
| **Backend** | Node.js, Express.js (ES Modules), Multer (file uploads), Helmet, Morgan |
| **Database** | MongoDB Atlas, Mongoose ODM, MongoDB-Memory-Server (dev fallback) |
| **Security** | JWT (JSON Web Tokens), bcryptjs, Express Rate Limiting, Input Sanitization |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## 👥 User Roles & Permissions

### 🎓 Student Role
- Register and log in securely.
- Access student dashboard with real-time stats (Pending, In Progress, Resolved).
- Submit complaints with title, description, category, building, room number, priority, and photo upload.
- Dynamic repeat issue detection warnings before submission.
- Track status history and technician assignment for personal complaints only.
- Report lost and found items.
- Browse campus lost-and-found listings with filters.
- Submit ownership claim requests with proof details and private contact info.
- Receive notifications on complaints progress and potential item matches.
- Manage profile details and update password.

### 🛠️ Staff & Admin Roles
- Access protected Admin Command Center.
- Filter, search, and inspect all campus complaints.
- Assign complaints to authorized staff technicians.
- Update complaint status with mandatory justification for Rejection or Reopening.
- Review and verify lost-and-found ownership claims (Approve / Reject).
- Finalize return receipt confirmations.
- View real-time calculated analytics (turnaround hours, median resolution, hotspots).
- Export complaints and facility reports as CSV.
- **Admin Only:** Campus user directory management (create staff/admin accounts, toggle user active status, update roles) and campus settings.

---

## 📁 Repository Structure

```
Smart Campus/
├── client/                     # React + Vite Frontend
│   ├── public/
│   │   ├── campus-icon.svg     # PWA app icon
│   │   ├── manifest.webmanifest# Web app manifest
│   │   └── sw.js               # Service Worker
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js          # API client with token injection & CSV download
│   │   ├── context/
│   │   │   ├── AuthContext.jsx # Auth state & session restoration
│   │   │   └── NotificationContext.jsx # Notifications & toasts
│   │   ├── components/
│   │   │   └── common/         # Navbar, Footer, StatusBadge, PriorityBadge,
│   │   │                       # OfflineBanner, InstallPrompt, LoadingSpinner, Modal
│   │   ├── pages/
│   │   │   ├── public/         # LandingPage, AboutPage, LoginPage, RegisterPage
│   │   │   ├── student/        # StudentDashboard, SubmitComplaint, MyComplaints,
│   │   │   │                   # ComplaintDetails, ProfilePage, NotificationsPage
│   │   │   ├── lostfound/      # LostFoundListings, ReportItem, ItemDetails
│   │   │   ├── admin/          # AdminDashboard, AllComplaints, AdminComplaintDetails,
│   │   │   │                   # LostFoundManagement, UserManagement, AnalyticsReports, AdminSettings
│   │   │   └── NotFoundPage.jsx
│   │   ├── routes/
│   │   │   └── ProtectedRoute.jsx # Role gating route wrapper
│   │   ├── App.jsx             # Router and page configuration
│   │   ├── main.jsx            # React root mount
│   │   └── index.css           # Tailwind CSS imports & custom utility layers
│   ├── vite.config.js          # Vite config with proxy & Tailwind plugin
│   ├── package.json
│   └── .env.example
├── server/                     # Node.js + Express Backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # Mongoose connection with Atlas/MemoryServer fallback
│   │   ├── controllers/        # auth, complaints, lostFound, dashboard, notifications, users
│   │   ├── middleware/         # auth (JWT), upload (Multer), errorHandler
│   │   ├── models/             # User, Complaint, LostFoundItem, Notification
│   │   ├── routes/             # Express route modules
│   │   ├── seed.js             # Realistic seeder with status histories & test accounts
│   │   └── server.js           # Express app bootstrap & route mounts
│   ├── uploads/                # Uploaded images directory
│   ├── package.json
│   ├── .env.example
│   └── .env
├── package.json                # Root scripts (dev, seed, install:all)
├── .gitignore
└── README.md
```

---

## ⚡ Quick Start & Local Setup

### 1. Prerequisites
- **Node.js** v18+ installed (tested on v24)
- **npm** v9+

### 2. Clone and Install Dependencies
From the project root:
```bash
# Install root, backend, and frontend dependencies
npm run install:all
```

### 3. Environment Variables
Both client and server have `.env.example` templates pre-configured.

**Server (`server/.env`):**
```env
PORT=5000
NODE_ENV=development
# Set your MongoDB Atlas connection string in production:
MONGO_URI=mongodb://127.0.0.1:27017/smart_campus
JWT_SECRET=smart_campus_connect_secret_jwt_key_2026_dev_env
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```
> **Note on Database:** If you do not have MongoDB running locally, the server automatically boots an in-memory database (`mongodb-memory-server`) and auto-seeds initial demo accounts and complaints.

**Client (`client/.env`):**
```env
VITE_API_URL=http://localhost:5000
```

### 4. Run the Full Application
From the root directory:
```bash
npm run dev
```
This runs both the backend API (`http://localhost:5000`) and the Vite React frontend (`http://localhost:5173`) concurrently.

---

## 🔑 Demo Credentials for Testing

You can use the **Quick Demo Auto-Fill** buttons on the Login page or use these credentials:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Student** | `student.alex@campus.edu` | `Password@123` | Student Dashboard, Submit Complaints, Lost & Found |
| **Admin** | `admin@campus.edu` | `Password@123` | Full Admin Dashboard, User Management, Analytics |
| **Staff** | `staff.rajesh@campus.edu` | `Password@123` | Complaint Assignments, Status Updates, Claims |

---

## 📡 REST API Reference

### Authentication
- `POST /api/auth/register` — Public student account registration (rate-limited)
- `POST /api/auth/login` — Sign in and issue JWT (rate-limited)
- `GET /api/auth/me` — Retrieve current authenticated user profile
- `PUT /api/auth/profile` — Update name, phone, or department
- `PUT /api/auth/password` — Change password with current password verification

### Complaints
- `POST /api/complaints` — Submit maintenance complaint (auto-detects repeated issues)
- `GET /api/complaints/my` — Get logged-in student's complaints (supports filters and search)
- `GET /api/complaints` — Get all complaints (Staff/Admin only, multi-criteria filtering)
- `GET /api/complaints/:id` — Inspect complaint details, history timeline, and assigned staff
- `PATCH /api/complaints/:id/status` — Update status with mandatory audit note (Staff/Admin only)
- `PATCH /api/complaints/:id/assign` — Assign complaint to staff technician (Staff/Admin only)
- `GET /api/complaints/check-repeat` — Dynamic pre-submission check for location repeat issues

### Lost and Found
- `POST /api/lost-found` — Report a Lost or Found belonging
- `GET /api/lost-found` — Browse active listings (public, with privacy protection)
- `GET /api/lost-found/:id` — View item details, suggested matches, and claims
- `POST /api/lost-found/:id/claims` — Submit an ownership claim request with proof
- `PATCH /api/lost-found/:id/claims/:claimId` — Approve or Reject a claim (Reporter or Staff)
- `PATCH /api/lost-found/:id/return` — Mark item as confirmed returned to owner

### Analytics & Dashboard
- `GET /api/dashboard/student` — Personal complaint counts and recent lost/found alerts
- `GET /api/dashboard/admin` — System metrics, real SLA turnaround hours, hotspots, and category stats
- `GET /api/dashboard/export/complaints` — Download full complaints audit report as CSV

### User Directory (Admin Only)
- `GET /api/users` — Browse student and staff users with pagination and role filters
- `POST /api/users` — Add a new Staff or Admin user account
- `PATCH /api/users/:id/role` — Update user permissions
- `PATCH /api/users/:id/status` — Toggle user active / deactivated state
- `GET /api/users/staff` — List all active technicians for assignment dropdown

### File Uploads
- `POST /api/upload` — Upload complaint or item evidence image (5MB limit, PNG/JPG/WEBP)

---

## 📱 Progressive Web App (PWA) Setup

- **Manifest:** Located at `/manifest.webmanifest` configuring theme color `#0f172a`, standalone display mode, and responsive SVG icons.
- **Service Worker:** Located at `/sw.js`. Uses a safe caching strategy for static application assets (HTML, CSS, JS, SVG) while strictly bypassing API calls, auth tokens, and POST requests.
- **Offline Guard:** An offline banner warns users when connection drops, and API calls display network disconnection notices rather than falsely claiming saved data.
- **Install Banner:** Desktop and mobile browsers display an install prompt for adding the application to the home screen.

---

## 🧪 Comprehensive Testing Checklist

- [x] **Student Registration & Login:** Public registration creates student accounts; invalid passwords (<6 chars) and duplicates are rejected.
- [x] **Role Access Control:** Students attempting to open `/admin/*` routes are redirected; staff permissions are verified server-side.
- [x] **Complaint Creation & Validation:** Required fields validated; images over 5MB rejected.
- [x] **Repeat Issue Hotspot Detection:** Entering the same location and category as existing reports triggers dynamic warnings and auto-flags repeated issues.
- [x] **Status Audit Workflow:** Changing status records technician name, timestamp, and audit note; students cannot resolve their own complaints.
- [x] **Lost & Found Matching:** Opposite-type listings with matching keywords or locations appear in "Possible Matches".
- [x] **Claim Verification & Return:** Requesters submit proof; finders or staff approve/reject claims; return records confirmation date.
- [x] **Database Analytics Verification:** Mean and median resolution times, category counts, and status pipelines reflect real database records.
- [x] **CSV Report Export:** Generates clean RFC-compliant CSV files with escaped fields.
- [x] **PWA & Offline Behavior:** Manifest installs cleanly; offline banner appears on connection loss.

---

## 🌐 Production Deployment Guide

### Backend (Render)
1. Push the repository to GitHub.
2. In Render, create a **Web Service** pointing to the repository root.
3. Set the **Root Directory** to `server`.
4. Set the **Build Command** to: `npm install`
5. Set the **Start Command** to: `npm start`
6. Add the following **Environment Variables**:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `MONGO_URI`: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/smart_campus?retryWrites=true&w=majority`
   - `JWT_SECRET`: `<secure-random-string-at-least-32-chars>`
   - `CLIENT_URL`: `https://your-frontend-app.vercel.app`

### Frontend (Vercel)
1. In Vercel, import the repository.
2. Set the **Root Directory** to `client`.
3. Framework Preset: **Vite**.
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Add Environment Variable:
   - `VITE_API_URL`: `https://your-backend-service.onrender.com`
7. Click **Deploy**.

---

## 📄 License
This project is developed for educational and campus administration purposes under the MIT License.
