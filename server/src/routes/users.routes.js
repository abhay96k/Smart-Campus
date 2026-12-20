import express from 'express';
import {
  getAllUsers,
  getStaffList,
  createUserByAdmin,
  updateUserRole,
  toggleUserStatus,
} from '../controllers/users.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Staff list for assigning complaints
router.get('/staff', protect, authorize('staff', 'admin'), getStaffList);

// Admin user management
router.get('/', protect, authorize('admin'), getAllUsers);
router.post('/', protect, authorize('admin'), createUserByAdmin);
router.patch('/:id/role', protect, authorize('admin'), updateUserRole);
router.patch('/:id/status', protect, authorize('admin'), toggleUserStatus);

export default router;
