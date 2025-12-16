import { getDatabase } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';

export const userModel = {
  // Create new user
  create: async (userData) => {
    const db = getDatabase();
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
    
    const newUser = {
      _id: new ObjectId(),
      email: userData.email.toLowerCase(),
      password_hash: hashedPassword,
      first_name: userData.first_name,
      last_name: userData.last_name,
      phone: userData.phone || null,
      date_of_birth: userData.date_of_birth || null,
      
      // ✅ ADĂUGAT: Rolul utilizatorului (default: customer)
      role: userData.role || 'customer', 
      
      subscription: false,
      subscription_type: 'basic',
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_login: null
    };

    const result = await db.collection('users').insertOne(newUser);
    return newUser;
  },

  // Find user by email
  findByEmail: async (email) => {
    const db = getDatabase();
    return await db.collection('users').findOne({ 
      email: email.toLowerCase() 
    });
  },

  // Find user by ID
  findById: async (userId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(userId) && userId.length === 24) {
      filter = { _id: new ObjectId(userId) };
    } else {
      filter = { _id: userId };
    }
    
    return await db.collection('users').findOne(filter);
  },

  // Update user profile
  update: async (userId, updateData) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(userId) && userId.length === 24) {
      filter = { _id: new ObjectId(userId) };
    } else {
      filter = { _id: userId };
    }

    // Remove sensitive data from update
    const { password, role, ...safeUpdateData } = updateData;
    
    await db.collection('users').updateOne(
      filter,
      { 
        $set: {
          ...safeUpdateData,
          updated_at: new Date().toISOString()
        }
      }
    );

    return await db.collection('users').findOne(filter);
  },

  // Update last login
  updateLastLogin: async (userId) => {
    const db = getDatabase();
    
    let filter;
    if (ObjectId.isValid(userId) && userId.length === 24) {
      filter = { _id: new ObjectId(userId) };
    } else {
      filter = { _id: userId };
    }

    await db.collection('users').updateOne(
      filter,
      { 
        $set: {
          last_login: new Date().toISOString()
        }
      }
    );
  },

  // Check if email exists
  emailExists: async (email) => {
    const db = getDatabase();
    const user = await db.collection('users').findOne({ 
      email: email.toLowerCase() 
    });
    return user !== null;
  },

  // Verify password
  verifyPassword: async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
};