import express from 'express';
import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  assignComplaint,
  checkRepeat,
} from '../controllers/complaints.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public/Private repeated check endpoint for the form
router.get('/check-repeat', protect, checkRepeat);

// Student complaints
router.post('/', protect, createComplaint);
router.get('/my', protect, getMyComplaints);

// Staff / Admin all complaints
router.get('/', protect, authorize('staff', 'admin'), getAllComplaints);

// Single complaint by ID
router.get('/:id', protect, getComplaintById);

// Staff / Admin status update (Students cannot resolve)
router.patch('/:id/status', protect, authorize('staff', 'admin'), updateComplaintStatus);

// Staff / Admin assignment
router.patch('/:id/assign', protect, authorize('staff', 'admin'), assignComplaint);

export default router;
