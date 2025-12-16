import express from 'express';
import { cartController } from '../controllers/cartController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/cart
// @desc    Get user's shopping cart with items and totals
// @access  Private
router.get('/', authMiddleware.protect, cartController.getCart);

// @route   POST /api/cart/items
// @desc    Add item to shopping cart
// @access  Private
router.post('/items', authMiddleware.protect, cartController.addToCart);

// @route   PUT /api/cart/items/:id
// @desc    Update cart item quantity
// @access  Private
router.put('/items/:id', authMiddleware.protect, cartController.updateCartItem);

// @route   DELETE /api/cart/items/:id
// @desc    Remove item from cart
// @access  Private
router.delete('/items/:id', authMiddleware.protect, cartController.removeFromCart);

// @route   DELETE /api/cart
// @desc    Clear user's entire cart
// @access  Private
router.delete('/', authMiddleware.protect, cartController.clearCart);

export default router;