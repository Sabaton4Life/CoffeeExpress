import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const inventoryRepository = {
  // Log inventory change
  logChange: async (logData) => {
    const db = getDatabase();
    
    const newLog = {
      _id: new ObjectId(),
      coffee_id: new ObjectId(logData.coffee_id),
      change_amount: logData.change_amount,
      new_stock_level: logData.new_stock_level,
      reason: logData.reason, // 'purchase', 'restock', 'adjustment', 'return'
      notes: logData.notes || '',
      created_at: new Date().toISOString()
    };

    // Get current stock to calculate new level if not provided
    if (!newLog.new_stock_level) {
      const coffee = await db.collection('coffees').findOne({ 
        _id: new ObjectId(logData.coffee_id) 
      });
      if (coffee) {
        newLog.new_stock_level = coffee.stock_quantity;
      }
    }

    await db.collection('inventory_log').insertOne(newLog);
    return newLog;
  },

  // Get inventory logs for coffee
  getLogsByCoffeeId: async (coffeeId, limit = 50) => {
    const db = getDatabase();
    
    return await db.collection('inventory_log')
      .find({ coffee_id: new ObjectId(coffeeId) })
      .sort({ created_at: -1 })
      .limit(limit)
      .toArray();
  }
};