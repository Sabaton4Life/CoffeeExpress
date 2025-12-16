import { cartService } from '../services/cartService.js';

export const cartController = {
  // Get user's cart - CU AUTH
  getCart: async (req, res) => {
    try {
      const userId = req.user.id; 
      console.log(`🛒 Fetching cart for user: ${userId}`);
      
      const cart = await cartService.getCart(userId);
      
      res.json({
        success: true,
        message: 'Cart retrieved successfully',
        data: cart,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getCart:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve cart',
        timestamp: new Date().toISOString()
      });
    }
  },

  // Add item to cart
  addToCart: async (req, res) => {
    try {
      const userId = req.user.id; 
      console.log(`🛒 Adding to cart for user ${userId}:`, req.body);
      
      const cartItem = await cartService.addToCart(userId, req.body);
      
      res.status(201).json({
        success: true,
        message: 'Item added to cart successfully',
        data: cartItem,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - addToCart:', error);
      
      if (error.message.includes('not found') || error.message.includes('not available')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Update cart item quantity
  updateCartItem: async (req, res) => {
    try {
      const userId = req.user._id;
      const { id } = req.params;
      const { quantity } = req.body;
      
      console.log(`🛒 Updating cart item ${id} for user ${userId}, quantity: ${quantity}`);
      
      const updatedItem = await cartService.updateCartItem(userId, id, quantity);
      
      res.json({
        success: true,
        message: 'Cart item updated successfully',
        data: updatedItem,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - updateCartItem:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Remove item from cart
  removeFromCart: async (req, res) => {
    try {
      const userId = req.user._id;
      const { id } = req.params;
      
      console.log(`🛒 Removing cart item ${id} for user ${userId}`);
      
      const result = await cartService.removeFromCart(userId, id);
      
      res.json({
        success: true,
        message: result.message,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - removeFromCart:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Clear user's cart
  clearCart: async (req, res) => {
    try {
      const userId = req.user._id;
      console.log(`🛒 Clearing cart for user ${userId}`);
      
      const result = await cartService.clearCart(userId);
      
      res.json({
        success: true,
        message: result.message,
        data: {
          deleted_count: result.deleted_count
        },
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - clearCart:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to clear cart',
        timestamp: new Date().toISOString()
      });
    }
  }
};