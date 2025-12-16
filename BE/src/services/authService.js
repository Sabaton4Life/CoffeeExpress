import { userModel } from '../models/userModel.js';
import jwt from 'jsonwebtoken';

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_SECRET || 'coffee_shop_secret_key', 
    { expiresIn: '30d' }
  );
};

export const authService = {
  // Register new user
  register: async (userData) => {
    try {
      const { email, password, first_name, last_name } = userData;

      // Validation
      if (!email || !password || !first_name || !last_name) {
        throw new Error('All fields are required: email, password, first_name, last_name');
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Please provide a valid email address');
      }

      // Password length
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Check if user already exists
      const existingUser = await userModel.findByEmail(email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create user
      const user = await userModel.create(userData);
      
      // Generate token
      const token = generateToken(user._id);
      
      // Update last login
      await userModel.updateLastLogin(user._id);

      // Return user data (without password)
      const { password_hash, ...userWithoutPassword } = user;
      
      return {
        user: userWithoutPassword,
        token
      };

    } catch (error) {
      console.error('AuthService - Error registering user:', error);
      throw error;
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      // Validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      // Find user
      const user = await userModel.findByEmail(email);
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      const isPasswordValid = await userModel.verifyPassword(password, user.password_hash);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Check if user is verified
      if (!user.is_verified) {
        console.log('User not verified - allowing login for demo');
        // throw new Error('Please verify your email address');
      }

      // Generate token
      const token = generateToken(user._id);
      
      // Update last login
      await userModel.updateLastLogin(user._id);

      // Return user data (without password)
      const { password_hash, ...userWithoutPassword } = user;
      
      return {
        user: userWithoutPassword,
        token
      };

    } catch (error) {
      console.error('AuthService - Error logging in:', error);
      throw error;
    }
  },

  // Get current user
  getCurrentUser: async (userId) => {
    try {
      const user = await userModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Return user without password
      const { password_hash, ...userWithoutPassword } = user;
      return userWithoutPassword;

    } catch (error) {
      console.error('AuthService - Error getting current user:', error);
      throw error;
    }
  }
};