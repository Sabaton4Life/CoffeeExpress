import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const orderRepository = {
  // Create new order
  create: async (orderData) => {
    const db = getDatabase();
    
    const newOrder = {
      _id: new ObjectId(),
      ...orderData,
      order_number: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const result = await db.collection('orders').insertOne(newOrder);
    return newOrder;
  },

  // Find order by ID
  findById: async (orderId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(orderId) && orderId.length === 24) {
      filter = { _id: new ObjectId(orderId) };
    } else {
      filter = { _id: orderId };
    }
    
    return await db.collection('orders').findOne(filter);
  },

  // Find orders by user ID
  findByUserId: async (userId, filters = {}) => {
    const db = getDatabase();
    
    let filter = { user_id: new ObjectId(userId) };
    
    // Apply additional filters
    if (filters.status) {
      filter.status = filters.status;
    }
    
    if (filters.startDate || filters.endDate) {
      filter.created_at = {};
      if (filters.startDate) {
        filter.created_at.$gte = new Date(filters.startDate).toISOString();
      }
      if (filters.endDate) {
        filter.created_at.$lte = new Date(filters.endDate).toISOString();
      }
    }
    
    return await db.collection('orders')
      .find(filter)
      .sort({ created_at: -1 })
      .toArray();
  },

  // Update order
  update: async (orderId, updateData) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(orderId) && orderId.length === 24) {
      filter = { _id: new ObjectId(orderId) };
    } else {
      filter = { _id: orderId };
    }

    await db.collection('orders').updateOne(
      filter,
      { 
        $set: {
          ...updateData,
          updated_at: new Date().toISOString()
        }
      }
    );

    return await db.collection('orders').findOne(filter);
  },

  // Delete order (soft delete - just update status)
  cancel: async (orderId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(orderId) && orderId.length === 24) {
      filter = { _id: new ObjectId(orderId) };
    } else {
      filter = { _id: orderId };
    }

    await db.collection('orders').updateOne(
      filter,
      { 
        $set: {
          status: 'cancelled',
          updated_at: new Date().toISOString()
        }
      }
    );

    return await db.collection('orders').findOne(filter);
  },

  // Get order with items 
  findOrderWithItems: async (orderId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(orderId) && orderId.length === 24) {
      filter = { _id: new ObjectId(orderId) };
    } else {
      filter = { _id: orderId };
    }
    
    const orders = await db.collection('orders')
      .aggregate([
        { $match: filter },
        {
          $lookup: {
            from: 'order_items',
            localField: '_id',
            foreignField: 'order_id',
            as: 'items'
          }
        },
        {
          $lookup: {
            from: 'coffees',
            localField: 'items.coffee_id',
            foreignField: '_id',
            as: 'coffeeDetails'
          }
        },
        {
          $addFields: {
            items: {
              $map: {
                input: "$items",
                as: "item",
                in: {
                  $mergeObjects: [
                    "$$item",
                    {
                      coffee: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$coffeeDetails",
                              as: "coffee",
                              cond: { $eq: ["$$coffee._id", "$$item.coffee_id"] }
                            }
                          },
                          0
                        ]
                      }
                    }
                  ]
                }
              }
            }
          }
        },
        {
          $project: {
            coffeeDetails: 0
          }
        }
      ])
      .toArray();

    return orders[0] || null;
  }
};