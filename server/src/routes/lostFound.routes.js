import express from 'express';
import {
  createItem,
  getItems,
  getItemById,
  submitClaim,
  reviewClaim,
  confirmReturn,
  getMyItems,
} from '../controllers/lostFound.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Publicly viewable listings, with optional auth so user claims can be highlighted
router.get('/', optionalAuth, getItems);
router.get('/my', protect, getMyItems);
router.get('/:id', optionalAuth, getItemById);

// Protected actions
router.post('/', protect, createItem);
router.post('/:id/claims', protect, submitClaim);
router.patch('/:id/claims/:claimId', protect, reviewClaim);
router.patch('/:id/return', protect, confirmReturn);

export default router;
