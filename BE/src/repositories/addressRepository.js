import { getDatabase } from '../config/database.js';
import { ObjectId } from 'mongodb';

export const addressRepository = {
  // Create address
  create: async (addressData) => {
    const db = getDatabase();
    const newAddress = {
      _id: new ObjectId(),
      ...addressData,
      user_id: new ObjectId(addressData.user_id),
      created_at: new Date().toISOString()
    };
    await db.collection('addresses').insertOne(newAddress);
    return newAddress;
  },

  // Find all addresses by user ID
  findByUserId: async (userId) => {
    const db = getDatabase();
    return await db.collection('addresses')
      .find({ user_id: new ObjectId(userId) })
      .toArray();
  },

  // Find specific address by ID
  findById: async (addressId) => {
    const db = getDatabase();
    return await db.collection('addresses').findOne({ 
      _id: new ObjectId(addressId) 
    });
  },

  // Update address
  update: async (addressId, updateData) => {
    const db = getDatabase();
    await db.collection('addresses').updateOne(
      { _id: new ObjectId(addressId) },
      { $set: updateData }
    );
    return await db.collection('addresses').findOne({ _id: new ObjectId(addressId) });
  },

  // Delete address
  delete: async (addressId) => {
    const db = getDatabase();
    const result = await db.collection('addresses').deleteOne({ 
      _id: new ObjectId(addressId) 
    });
    return result.deletedCount > 0;
  }
};