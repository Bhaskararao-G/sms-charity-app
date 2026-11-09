
import express from 'express';

import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  archiveUser,
  activateUser,
  makeAdmin
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// All user CRUD operations require Admin authentication
router.use(protect, adminOnly);

// Create Member
router.post('/create', createUser);

// Get all Users
router.get('/get', getUsers);

// Get User by ID
router.get('/get/:id', getUserById);

// Update User and Member Details
router.put('/update/:id', updateUser);

// Archive User
router.patch('/archive/:id', archiveUser);

// Activate User
router.patch('/activate/:id', activateUser);

// Promote Member to Admin
router.patch('/make-admin/:id', makeAdmin);

export default router;
