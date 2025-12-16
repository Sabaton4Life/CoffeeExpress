import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const reviewRepository = {
  // Get all reviews for a specific coffee
  findByCoffeeId: async (coffeeId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      filter = { coffee_id: new ObjectId(coffeeId) };
    } else if (!isNaN(coffeeId)) {
      filter = { coffee_id: parseInt(coffeeId) };
    } else {
      filter = { coffee_id: coffeeId };
    }
    
    return await db.collection('reviews')
      .find(filter)
      .sort({ created_at: -1 })
      .toArray();
  },

  // Get review by ID
  findById: async (reviewId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(reviewId) && reviewId.length === 24) {
      filter = { _id: new ObjectId(reviewId) };
    } else if (!isNaN(reviewId)) {
      filter = { _id: parseInt(reviewId) };
    } else {
      filter = { _id: reviewId };
    }
    
    return await db.collection('reviews').findOne(filter);
  },

  // Create new review
  create: async (reviewData) => {
    const db = getDatabase();
    
    const newReview = {
      _id: new ObjectId(),
      ...reviewData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await db.collection('reviews').insertOne(newReview);
    return newReview;
  },

  // Update review
  update: async (reviewId, updateData) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(reviewId) && reviewId.length === 24) {
      filter = { _id: new ObjectId(reviewId) };
    } else if (!isNaN(reviewId)) {
      filter = { _id: parseInt(reviewId) };
    } else {
      filter = { _id: reviewId };
    }
    
    await db.collection('reviews').updateOne(
      filter,
      { 
        $set: {
          ...updateData,
          updated_at: new Date().toISOString()
        }
      }
    );

    return await db.collection('reviews').findOne(filter);
  },

  // Delete review
  delete: async (reviewId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(reviewId) && reviewId.length === 24) {
      filter = { _id: new ObjectId(reviewId) };
    } else if (!isNaN(reviewId)) {
      filter = { _id: parseInt(reviewId) };
    } else {
      filter = { _id: reviewId };
    }
    
    const result = await db.collection('reviews').deleteOne(filter);
    return result.deletedCount > 0;
  },

  // Get reviews by user
  findByUserId: async (userId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(userId) && userId.length === 24) {
      filter = { user_id: new ObjectId(userId) };
    } else if (!isNaN(userId)) {
      filter = { user_id: parseInt(userId) };
    } else {
      filter = { user_id: userId };
    }
    
    return await db.collection('reviews')
      .find(filter)
      .sort({ created_at: -1 })
      .toArray();
  },

  // Get average rating for a coffee
  getAverageRating: async (coffeeId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      filter = { coffee_id: new ObjectId(coffeeId) };
    } else if (!isNaN(coffeeId)) {
      filter = { coffee_id: parseInt(coffeeId) };
    } else {
      filter = { coffee_id: coffeeId };
    }
    
    const result = await db.collection('reviews')
      .aggregate([
        { $match: filter },
        { $group: { _id: null, averageRating: { $avg: "$rating" } } }
      ])
      .toArray();
    
    return result.length > 0 ? result[0].averageRating : 0;
  }
};