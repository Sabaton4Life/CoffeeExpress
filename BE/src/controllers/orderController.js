import { orderService } from '../services/orderService.js';

export const orderController = {
  // Create order from cart
  createOrder: async (req, res) => {
    try {
      const userId = req.user.id;
      console.log(`📦 Creating order for user: ${userId}`, req.body);
      
      const order = await orderService.createOrderFromCart(userId, req.body);
      
      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Order Controller Error - createOrder:', error);
      
      if (error.message.includes('Cart is empty') || 
          error.message.includes('Insufficient stock')) {
        return res.status(400).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create order',
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get user's orders
  getUserOrders: async (req, res) => {
    try {
      const userId = req.user.id;
      const { status, startDate, endDate } = req.query;
      
      console.log(`📋 Getting orders for user: ${userId}`, { status, startDate, endDate });
      
      const filters = {};
      if (status) filters.status = status;
      if (startDate) filters.startDate = startDate;
      if (endDate) filters.endDate = endDate;
      
      const orders = await orderService.getUserOrders(userId, filters);
      
      res.json({
        success: true,
        message: 'Orders retrieved successfully',
        data: orders,
        count: orders.length,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Order Controller Error - getUserOrders:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve orders',
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get order by ID
  getOrderById: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      
      console.log(`📄 Getting order ${id} for user: ${userId}`);
      
      const order = await orderService.getOrderById(userId, id);
      
      res.json({
        success: true,
        message: 'Order retrieved successfully',
        data: order,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Order Controller Error - getOrderById:', error);
      
      if (error.message.includes('not found') || 
          error.message.includes('Not authorized')) {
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

  // Cancel order
  cancelOrder: async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      
      console.log(`❌ Cancelling order ${id} for user: ${userId}`);
      
      const cancelledOrder = await orderService.cancelOrder(userId, id);
      
      res.json({
        success: true,
        message: 'Order cancelled successfully',
        data: cancelledOrder,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Order Controller Error - cancelOrder:', error);
      
      if (error.message.includes('not found') || 
          error.message.includes('Not authorized') ||
          error.message.includes('cannot be cancelled')) {
        return res.status(400).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to cancel order',
        timestamp: new Date().toISOString()
      });
    }
  },

  // Update order status (admin only)
  updateOrderStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      
      console.log(`🔄 Updating order ${id} status to: ${status}`);
      
      // TODO: Add admin check middleware
      // if (!req.user.isAdmin) {
      //   return res.status(403).json({
      //     success: false,
      //     message: 'Not authorized. Admin access required'
      //   });
      // }
      
      const updatedOrder = await orderService.updateOrderStatus(id, status, notes);
      
      res.json({
        success: true,
        message: 'Order status updated successfully',
        data: updatedOrder,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Order Controller Error - updateOrderStatus:', error);
      
      if (error.message.includes('Invalid order status')) {
        return res.status(400).json({
          success: false,
          message: error.message,
          timestamp: new Date().toISOString()
        });
      }
      
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update order status',
        timestamp: new Date().toISOString()
      });
    }
  }
};