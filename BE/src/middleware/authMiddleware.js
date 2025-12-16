import jwt from 'jsonwebtoken';
import { userModel } from '../models/userModel.js';

export const authMiddleware = {
  // Protect routes - verify JWT token
  protect: async (req, res, next) => {
    try {
      let token;

      // Check for token in header
      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
      }

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, no token provided',
          timestamp: new Date().toISOString()
        });
      }

      try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'coffee_shop_secret_key');
        
        // Check if user still exists
        const user = await userModel.findById(decoded.id);
        if (!user) {
          return res.status(401).json({
            success: false,
            message: 'User not found',
            timestamp: new Date().toISOString()
          });
        }

        // Add user to request
        req.user = {
          id: user._id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name
        };

        next();
      } catch (jwtError) {
        return res.status(401).json({
          success: false,
          message: 'Not authorized, invalid token',
          timestamp: new Date().toISOString()
        });
      }

    } catch (error) {
      console.error('❌ Auth Middleware Error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error in authentication',
        timestamp: new Date().toISOString()
      });
    }
  },

  // Optional auth - doesn't throw error if no token
  optional: async (req, res, next) => {
    try {
      let token;

      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
      }

      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET || 'coffee_shop_secret_key');
          const user = await userModel.findById(decoded.id);
          
          if (user) {
            req.user = {
              id: user._id,
              email: user.email,
              first_name: user.first_name,
              last_name: user.last_name
            };
          }
        } catch (jwtError) {
          // Token is invalid, but we don't throw error for optional auth
          console.log('Optional auth - invalid token, continuing without user');
        }
      }

      next();
    } catch (error) {
      console.error('❌ Optional Auth Middleware Error:', error);
      next();
    }
  }
};