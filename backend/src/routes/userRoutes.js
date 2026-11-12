
import express from 'express';

import {
  getUsers,
  getUserById,
  updateUser,
  archiveUser,
  activateUser,
  makeAdmin
} from '../controllers/userController.js';

import {
  protect,
  adminOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

// Get all users
router.get('/', getUsers);

// Get user by ID
router.get('/:id', getUserById);

// Update user name and email
router.put('/:id', updateUser);

// Archive user
router.patch('/:id/archive', archiveUser);

// Activate user
router.patch('/:id/activate', activateUser);

// Promote member to admin
router.patch('/:id/make-admin', makeAdmin);

export default router;

