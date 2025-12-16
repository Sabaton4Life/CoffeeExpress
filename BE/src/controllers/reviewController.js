import { reviewService } from '../services/reviewService.js';

export const reviewController = {
  // Get all reviews for a specific coffee
  getReviewsByCoffeeId: async (req, res) => {
    try {
      const { coffeeId } = req.params;
      console.log(`📝 Fetching reviews for coffee: ${coffeeId}`);
      
      const result = await reviewService.getReviewsByCoffeeId(coffeeId);
      
      res.json({
        success: true,
        message: 'Reviews retrieved successfully',
        data: result,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getReviewsByCoffeeId:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get review by ID
  getReviewById: async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`📝 Fetching review: ${id}`);
      
      const review = await reviewService.getReviewById(id);
      
      res.json({
        success: true,
        message: 'Review retrieved successfully',
        data: review,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getReviewById:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Create new review
  createReview: async (req, res) => {
    try {
      console.log('🆕 Creating new review:', req.body);
      
      const newReview = await reviewService.createReview(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Review created successfully',
        data: newReview,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - createReview:', error);
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Update review
  updateReview: async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`✏️ Updating review ${id}:`, req.body);
      
      const updatedReview = await reviewService.updateReview(id, req.body);
      
      res.json({
        success: true,
        message: 'Review updated successfully',
        data: updatedReview,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - updateReview:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Delete review
  deleteReview: async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting review: ${id}`);
      
      const result = await reviewService.deleteReview(id);
      
      res.json({
        success: true,
        message: result.message,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - deleteReview:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get reviews by user
  getReviewsByUserId: async (req, res) => {
    try {
      const { userId } = req.params;
      console.log(`📝 Fetching reviews by user: ${userId}`);
      
      const reviews = await reviewService.getReviewsByUserId(userId);
      
      res.json({
        success: true,
        message: 'User reviews retrieved successfully',
        data: reviews,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getReviewsByUserId:', error);
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get coffee rating statistics
  getCoffeeRatingStats: async (req, res) => {
    try {
      const { coffeeId } = req.params;
      console.log(`📊 Fetching rating stats for coffee: ${coffeeId}`);
      
      const stats = await reviewService.getCoffeeRatingStats(coffeeId);
      
      res.json({
        success: true,
        message: 'Rating statistics retrieved successfully',
        data: stats,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getCoffeeRatingStats:', error);
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
};