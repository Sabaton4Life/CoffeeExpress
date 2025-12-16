import express from 'express';
import { orderController } from '../controllers/orderController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware.protect);

// @route   POST /api/orders
// @desc    Create new order from cart
// @access  Private
router.post('/', orderController.createOrder);

// @route   GET /api/orders
// @desc    Get user's orders with optional filtering
// @access  Private
router.get('/', orderController.getUserOrders);

// @route   GET /api/orders/:id
// @desc    Get specific order by ID
// @access  Private
router.get('/:id', orderController.getOrderById);

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel an order
// @access  Private
router.put('/:id/cancel', orderController.cancelOrder);

// @route   PUT /api/orders/:id/status
// @desc    Update order status (admin only)
// @access  Private/Admin
router.put('/:id/status', orderController.updateOrderStatus);

export default router;