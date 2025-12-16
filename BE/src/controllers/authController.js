import { authService } from '../services/authService.js';

export const authController = {
  // Register new user
  register: async (req, res) => {
    try {
      console.log('👤 Registering new user:', { 
        email: req.body.email, 
        first_name: req.body.first_name,
        last_name: req.body.last_name 
      });
      
      const result = await authService.register(req.body);
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Auth Controller Error - register:', error);
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Login user
  login: async (req, res) => {
    try {
      console.log('🔐 User login attempt:', { email: req.body.email });
      
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      
      res.json({
        success: true,
        message: 'Login successful',
        data: result,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Auth Controller Error - login:', error);
      
      res.status(401).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get current user
  getMe: async (req, res) => {
    try {
      const userId = req.user.id;
      console.log('👤 Getting current user profile:', userId);
      
      const user = await authService.getCurrentUser(userId);
      
      res.json({
        success: true,
        message: 'User profile retrieved successfully',
        data: user,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Auth Controller Error - getMe:', error);
      
      res.status(404).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
};