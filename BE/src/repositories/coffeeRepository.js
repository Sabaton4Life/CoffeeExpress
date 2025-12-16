import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const coffeeRepository = {
  // Get all coffees with optional filters
  findAll: async (filters = {}) => {
    const db = getDatabase();
    return await db.collection('coffees')
      .find(filters)
      .sort({ name: 1 })
      .toArray();
  },

  // Get coffee by ID 
  findById: async (coffeeId) => {
    const db = getDatabase();
    
    let filter;
    
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      // It's an ObjectId string
      filter = { _id: new ObjectId(coffeeId) };
    } else if (!isNaN(coffeeId)) {
      // It's a numeric ID (for new coffees we'll create)
      filter = { _id: parseInt(coffeeId) };
    } else {
      // It's a string ID
      filter = { _id: coffeeId };
    }
    
    return await db.collection('coffees').findOne(filter);
  },

  // Create new coffee 
  create: async (coffeeData) => {
    const db = getDatabase();
    
    const newCoffee = {
      _id: new ObjectId(),  
      ...coffeeData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = await db.collection('coffees').insertOne(newCoffee);
    return newCoffee;
  },

  // Update coffee 
  update: async (coffeeId, updateData) => {
    const db = getDatabase();
    
    let filter;
    
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      filter = { _id: new ObjectId(coffeeId) };
    } else if (!isNaN(coffeeId)) {
      filter = { _id: parseInt(coffeeId) };
    } else {
      filter = { _id: coffeeId };
    }
    
    await db.collection('coffees').updateOne(
      filter,
      { 
        $set: {
          ...updateData,
          updated_at: new Date().toISOString()
        }
      }
    );

    return await db.collection('coffees').findOne(filter);
  },

  // Delete coffee - FIXED FOR ObjectId
  delete: async (coffeeId) => {
    const db = getDatabase();
    
    let filter;
    
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      filter = { _id: new ObjectId(coffeeId) };
    } else if (!isNaN(coffeeId)) {
      filter = { _id: parseInt(coffeeId) };
    } else {
      filter = { _id: coffeeId };
    }
    
    const result = await db.collection('coffees').deleteOne(filter);
    return result.deletedCount > 0;
  },

  // Count coffees with filters
  count: async (filters = {}) => {
    const db = getDatabase();
    return await db.collection('coffees').countDocuments(filters);
  }
};