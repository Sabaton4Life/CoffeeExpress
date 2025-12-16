import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const orderItemRepository = {
  // Create order items
  createItems: async (items) => {
    const db = getDatabase();
    
    const orderItems = items.map(item => ({
      _id: new ObjectId(),
      order_id: new ObjectId(item.order_id),
      coffee_id: new ObjectId(item.coffee_id),
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.total_price
    }));

    if (orderItems.length > 0) {
      await db.collection('order_items').insertMany(orderItems);
    }
    
    return orderItems;
  },

  // Get items by order ID
  findByOrderId: async (orderId) => {
    const db = getDatabase();
    
    return await db.collection('order_items')
      .find({ order_id: new ObjectId(orderId) })
      .toArray();
  }
};