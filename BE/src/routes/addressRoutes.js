import express from 'express';
import { addressController } from '../controllers/addressController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Middleware de protecție: Toate rutele de adrese necesită autentificare
router.use(authMiddleware.protect);

// @route   GET /api/addresses
// @desc    Obține toate adresele utilizatorului logat
// @access  Private
router.get('/', addressController.getAddresses);

// @route   POST /api/addresses
// @desc    Adaugă o adresă nouă
// @access  Private
router.post('/', addressController.addAddress);

// @route   DELETE /api/addresses/:id
// @desc    Șterge o adresă
// @access  Private
router.delete('/:id', addressController.deleteAddress);

export default router;