import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const cartRepository = {
  // Get cart items for user
  findByUserId: async (userId) => {
    const db = getDatabase();
    
    return await db.collection('cart_items')
      .aggregate([
        { $match: { user_id: new ObjectId(userId) } },
        {
          $lookup: {
            from: 'coffees',
            localField: 'coffee_id',
            foreignField: '_id',
            as: 'coffee'
          }
        },
        { $unwind: '$coffee' },
        {
          $project: {
            _id: 1,
            quantity: 1,
            coffee_id: 1,
            created_at: 1,
            updated_at: 1,
            'coffee._id': 1,
            'coffee.name': 1,
            'coffee.price': 1,
            'coffee.image': 1,
            'coffee.weight_grams': 1,
            'coffee.is_available': 1,
            'coffee.stock_quantity': 1
          }
        }
      ])
      .toArray();
  },

  // Find cart item by user and coffee
  findByUserAndCoffee: async (userId, coffeeId) => {
    const db = getDatabase();
    
    let coffeeFilter;
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      coffeeFilter = new ObjectId(coffeeId);
    } else if (!isNaN(coffeeId)) {
      coffeeFilter = parseInt(coffeeId);
    } else {
      coffeeFilter = coffeeId;
    }
    
    return await db.collection('cart_items').findOne({
      user_id: new ObjectId(userId),
      coffee_id: coffeeFilter
    });
  },

  // Add item to cart
  create: async (cartItemData) => {
    const db = getDatabase();
    
    const newCartItem = {
      _id: new ObjectId(),
      ...cartItemData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await db.collection('cart_items').insertOne(newCartItem);
    return newCartItem;
  },

  // Update cart item quantity
  updateQuantity: async (cartItemId, quantity) => {
    const db = getDatabase();
    
    await db.collection('cart_items').updateOne(
      { _id: new ObjectId(cartItemId) },
      { 
        $set: { 
          quantity,
          updated_at: new Date().toISOString()
        }
      }
    );

    return await db.collection('cart_items').findOne({ 
      _id: new ObjectId(cartItemId) 
    });
  },

  // Remove item from cart
  delete: async (cartItemId) => {
    const db = getDatabase();
    const result = await db.collection('cart_items').deleteOne({ 
      _id: new ObjectId(cartItemId) 
    });
    return result.deletedCount > 0;
  },

  // Clear user's cart
  clearByUserId: async (userId) => {
    const db = getDatabase();
    const result = await db.collection('cart_items').deleteMany({ 
      user_id: new ObjectId(userId) 
    });
    return result.deletedCount;
  },

  // Remove cart items (after order creation)
  deleteByUserAndCoffee: async (userId, coffeeId) => {
    const db = getDatabase();
    
    let coffeeFilter;
    if (ObjectId.isValid(coffeeId) && coffeeId.length === 24) {
      coffeeFilter = new ObjectId(coffeeId);
    } else {
      coffeeFilter = coffeeId;
    }
    
    const result = await db.collection('cart_items').deleteOne({
      user_id: new ObjectId(userId),
      coffee_id: coffeeFilter
    });
    return result.deletedCount > 0;
  }
};