import { orderRepository } from '../repositories/orderRepository.js';
import { orderItemRepository } from '../repositories/orderItemRepository.js';
import { cartRepository } from '../repositories/cartRepository.js';
import { coffeeRepository } from '../repositories/coffeeRepository.js';
import { inventoryRepository } from '../repositories/inventoryRepository.js';
import { ObjectId } from 'mongodb';

export const orderService = {
  // Create order from cart
  createOrderFromCart: async (userId, orderData) => {
    try {
      const { shipping_address_id, billing_address_id, payment_method, notes } = orderData;
      
      // Get user's cart items
      const cartItems = await cartRepository.findByUserId(userId);
      
      if (!cartItems || cartItems.length === 0) {
        throw new Error('Cart is empty');
      }

      // Calculate totals and validate stock
      let totalAmount = 0;
      const orderItems = [];
      
      for (const cartItem of cartItems) {
        const coffee = cartItem.coffee;
        
        // Check stock
        if (coffee.stock_quantity < cartItem.quantity) {
          throw new Error(`Insufficient stock for ${coffee.name}. Available: ${coffee.stock_quantity}`);
        }

        // Calculate item total
        const itemTotal = coffee.price * cartItem.quantity;
        totalAmount += itemTotal;

        // Prepare order item
        orderItems.push({
          coffee_id: coffee._id,
          quantity: cartItem.quantity,
          unit_price: coffee.price,
          total_price: itemTotal
        });
      }

      // Add shipping cost (example: 10% of total, min 10, max 50)
      const shippingCost = Math.min(Math.max(totalAmount * 0.1, 10), 50);
      const taxAmount = totalAmount * 0.19; // 19% TVA
      const grandTotal = totalAmount + shippingCost + taxAmount;

      // Create order
      const order = await orderRepository.create({
        user_id: new ObjectId(userId),
        status: 'pending',
        total_amount: parseFloat(grandTotal.toFixed(2)),
        shipping_address_id: shipping_address_id ? new ObjectId(shipping_address_id) : null,
        billing_address_id: billing_address_id ? new ObjectId(billing_address_id) : null,
        payment_status: 'pending',
        payment_method: payment_method || 'card',
        shipping_method: 'standard',
        shipping_cost: parseFloat(shippingCost.toFixed(2)),
        tax_amount: parseFloat(taxAmount.toFixed(2)),
        notes: notes || ''
      });

      // Create order items
      const itemsWithOrderId = orderItems.map(item => ({
        ...item,
        order_id: order._id
      }));
      
      await orderItemRepository.createItems(itemsWithOrderId);

      // Update coffee stock
      for (const cartItem of cartItems) {
        await coffeeRepository.update(cartItem.coffee_id.toString(), {
          $inc: { stock_quantity: -cartItem.quantity }
        });

        // Log inventory change
        await inventoryRepository.logChange({
          coffee_id: cartItem.coffee_id,
          change_amount: -cartItem.quantity,
          reason: 'purchase',
          notes: `Order: ${order.order_number}`
        });
      }

      // Clear user's cart
      await cartRepository.clearByUserId(userId);

      // Return order with items
      return await orderRepository.findOrderWithItems(order._id);

    } catch (error) {
      console.error('OrderService - Error creating order:', error);
      throw error;
    }
  },

  // Get user's orders
  getUserOrders: async (userId, filters = {}) => {
    try {
      const orders = await orderRepository.findByUserId(userId, filters);
      
      // Get items for each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const orderWithItems = await orderRepository.findOrderWithItems(order._id);
          return orderWithItems || order;
        })
      );

      return ordersWithItems;

    } catch (error) {
      console.error('OrderService - Error getting user orders:', error);
      throw new Error('Failed to retrieve orders');
    }
  },

  // Get order by ID (with user verification)
  getOrderById: async (userId, orderId) => {
    try {
      const order = await orderRepository.findOrderWithItems(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      // Verify order belongs to user
      if (order.user_id.toString() !== userId.toString()) {
        throw new Error('Not authorized to view this order');
      }

      return order;

    } catch (error) {
      console.error('OrderService - Error getting order:', error);
      throw error;
    }
  },

  // Cancel order
  cancelOrder: async (userId, orderId) => {
    try {
      // Get order and verify ownership
      const order = await orderRepository.findById(orderId);
      
      if (!order) {
        throw new Error('Order not found');
      }

      if (order.user_id.toString() !== userId.toString()) {
        throw new Error('Not authorized to cancel this order');
      }

      // Check if order can be cancelled
      const cancellableStatuses = ['pending', 'confirmed'];
      if (!cancellableStatuses.includes(order.status)) {
        throw new Error(`Order cannot be cancelled. Current status: ${order.status}`);
      }

      // Cancel order
      const cancelledOrder = await orderRepository.cancel(orderId);

      // Restore stock if order was processing
      if (order.status === 'confirmed') {
        const orderItems = await orderItemRepository.findByOrderId(orderId);
        
        for (const item of orderItems) {
          await coffeeRepository.update(item.coffee_id.toString(), {
            $inc: { stock_quantity: item.quantity }
          });

          // Log inventory change
          await inventoryRepository.logChange({
            coffee_id: item.coffee_id,
            change_amount: item.quantity,
            reason: 'return',
            notes: `Order cancelled: ${order.order_number}`
          });
        }
      }

      return cancelledOrder;

    } catch (error) {
      console.error('OrderService - Error cancelling order:', error);
      throw error;
    }
  },

  // Update order status (admin function - will be protected)
  updateOrderStatus: async (orderId, status, notes = '') => {
    try {
      const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
      
      if (!validStatuses.includes(status)) {
        throw new Error('Invalid order status');
      }

      const updateData = { status };
      if (notes) {
        updateData.notes = notes;
      }

      return await orderRepository.update(orderId, updateData);

    } catch (error) {
      console.error('OrderService - Error updating order status:', error);
      throw error;
    }
  }
};