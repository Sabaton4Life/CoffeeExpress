import { reviewRepository } from '../repositories/reviewRepository.js';
import { coffeeRepository } from '../repositories/coffeeRepository.js';

export const reviewService = {
  // Get all reviews for a specific coffee
  getReviewsByCoffeeId: async (coffeeId) => {
    try {
      if (!coffeeId) {
        throw new Error('Coffee ID is required');
      }

      // Verify coffee exists
      const coffee = await coffeeRepository.findById(coffeeId);
      if (!coffee) {
        throw new Error('Coffee not found');
      }

      const reviews = await reviewRepository.findByCoffeeId(coffeeId);
      
      // Get average rating
      const averageRating = await reviewRepository.getAverageRating(coffeeId);
      
      return {
        coffee: {
          _id: coffee._id,
          name: coffee.name
        },
        reviews,
        averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
        totalReviews: reviews.length
      };

    } catch (error) {
      console.error('ReviewService - Error getting reviews by coffee ID:', error);
      throw error;
    }
  },

  // Get review by ID
  getReviewById: async (reviewId) => {
    try {
      if (!reviewId) {
        throw new Error('Review ID is required');
      }

      const review = await reviewRepository.findById(reviewId);
      
      if (!review) {
        throw new Error('Review not found');
      }

      return review;

    } catch (error) {
      console.error('ReviewService - Error getting review by ID:', error);
      throw error;
    }
  },

  // Create new review
  createReview: async (reviewData) => {
    try {
      const { coffee_id, user_id, rating, comment } = reviewData;

      // Basic validation
      if (!coffee_id || !user_id || !rating) {
        throw new Error('Coffee ID, User ID, and Rating are required');
      }

      // Validate rating range
      if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Verify coffee exists
      const coffee = await coffeeRepository.findById(coffee_id);
      if (!coffee) {
        throw new Error('Coffee not found');
      }

      // Check if user already reviewed this coffee
      const existingReviews = await reviewRepository.findByCoffeeId(coffee_id);
      const userAlreadyReviewed = existingReviews.some(review => 
        review.user_id.toString() === user_id.toString()
      );

      if (userAlreadyReviewed) {
        throw new Error('You have already reviewed this coffee');
      }

      const newReview = await reviewRepository.create({
        coffee_id,
        user_id,
        rating: parseInt(rating),
        comment: comment || '',
        user_name: reviewData.user_name || 'Anonymous'
      });

      return newReview;

    } catch (error) {
      console.error('ReviewService - Error creating review:', error);
      throw error;
    }
  },

  // Update review
  updateReview: async (reviewId, updateData) => {
    try {
      if (!reviewId) {
        throw new Error('Review ID is required');
      }

      // Check if review exists
      const existingReview = await reviewRepository.findById(reviewId);
      if (!existingReview) {
        throw new Error('Review not found');
      }

      // Validate rating if provided
      if (updateData.rating && (updateData.rating < 1 || updateData.rating > 5)) {
        throw new Error('Rating must be between 1 and 5');
      }

      const updatedReview = await reviewRepository.update(reviewId, updateData);
      return updatedReview;

    } catch (error) {
      console.error('ReviewService - Error updating review:', error);
      throw error;
    }
  },

  // Delete review
  deleteReview: async (reviewId) => {
    try {
      if (!reviewId) {
        throw new Error('Review ID is required');
      }

      // Check if review exists
      const existingReview = await reviewRepository.findById(reviewId);
      if (!existingReview) {
        throw new Error('Review not found');
      }

      const deleted = await reviewRepository.delete(reviewId);
      if (!deleted) {
        throw new Error('Failed to delete review');
      }

      return { message: 'Review deleted successfully' };

    } catch (error) {
      console.error('ReviewService - Error deleting review:', error);
      throw error;
    }
  },

  // Get reviews by user
  getReviewsByUserId: async (userId) => {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const reviews = await reviewRepository.findByUserId(userId);
      
      // Get coffee details for each review
      const reviewsWithCoffee = await Promise.all(
        reviews.map(async (review) => {
          const coffee = await coffeeRepository.findById(review.coffee_id);
          return {
            ...review,
            coffee: coffee ? { 
              _id: coffee._id, 
              name: coffee.name,
              image: coffee.image 
            } : null
          };
        })
      );

      return reviewsWithCoffee;

    } catch (error) {
      console.error('ReviewService - Error getting reviews by user ID:', error);
      throw error;
    }
  },

  // Get coffee rating statistics
  getCoffeeRatingStats: async (coffeeId) => {
    try {
      if (!coffeeId) {
        throw new Error('Coffee ID is required');
      }

      const reviews = await reviewRepository.findByCoffeeId(coffeeId);
      
      const ratingCounts = {
        1: 0, 2: 0, 3: 0, 4: 0, 5: 0
      };

      reviews.forEach(review => {
        ratingCounts[review.rating]++;
      });

      const averageRating = await reviewRepository.getAverageRating(coffeeId);

      return {
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: reviews.length,
        ratingDistribution: ratingCounts
      };

    } catch (error) {
      console.error('ReviewService - Error getting rating stats:', error);
      throw error;
    }
  }
};