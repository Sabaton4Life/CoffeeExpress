import express from 'express';
import { coffeeController } from '../controllers/coffeeController.js';
import { reviewController } from '../controllers/reviewController.js'; 

const router = express.Router();

// @route   GET /api/coffees
// @desc    Get all coffees with optional filtering
// @access  Public
router.get('/', coffeeController.getAllCoffees);

// @route   GET /api/coffees/:id
// @desc    Get single coffee by ID
// @access  Public
router.get('/:id', coffeeController.getCoffeeById);

// @route   POST /api/coffees
// @desc    Create new coffee
// @access  Private/Admin
router.post('/', coffeeController.createCoffee);

// @route   PUT /api/coffees/:id
// @desc    Update coffee
// @access  Private/Admin
router.put('/:id', coffeeController.updateCoffee);

// @route   DELETE /api/coffees/:id
// @desc    Delete coffee
// @access  Private/Admin
router.delete('/:id', coffeeController.deleteCoffee);

// @route   GET /api/coffees/:id/reviews
// @desc    Get reviews for a specific coffee (nested route)
// @access  Public
router.get('/:id/reviews', reviewController.getReviewsByCoffeeId);

export default router;