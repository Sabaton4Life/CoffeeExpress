import express from 'express';
import { reviewController } from '../controllers/reviewController.js';

const router = express.Router();

// @route   GET /api/reviews/coffee/:coffeeId
// @desc    Get all reviews for a specific coffee
// @access  Public
router.get('/coffee/:coffeeId', reviewController.getReviewsByCoffeeId);

// @route   GET /api/reviews/user/:userId
// @desc    Get all reviews by a specific user
// @access  Public
router.get('/user/:userId', reviewController.getReviewsByUserId);

// @route   GET /api/reviews/:id
// @desc    Get single review by ID
// @access  Public
router.get('/:id', reviewController.getReviewById);

// @route   POST /api/reviews
// @desc    Create new review
// @access  Public (will be Private with auth)
router.post('/', reviewController.createReview);

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Public (will be Private with auth)
router.put('/:id', reviewController.updateReview);

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Public (will be Private with auth)
router.delete('/:id', reviewController.deleteReview);

// @route   GET /api/reviews/coffee/:coffeeId/stats
// @desc    Get rating statistics for a coffee
// @access  Public
router.get('/coffee/:coffeeId/stats', reviewController.getCoffeeRatingStats);

export default router;