import express from 'express';
import {
  getStudentDashboard,
  getAdminDashboard,
  exportComplaintsCSV,
} from '../controllers/dashboard.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/student', protect, getStudentDashboard);
router.get('/admin', protect, authorize('staff', 'admin'), getAdminDashboard);
router.get('/export/complaints', protect, authorize('staff', 'admin'), exportComplaintsCSV);

export default router;
