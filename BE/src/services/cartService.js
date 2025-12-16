import { cartRepository } from '../repositories/cartRepository.js';
import { coffeeRepository } from '../repositories/coffeeRepository.js';

export const cartService = {
  // Get user's cart with coffee details
  getCart: async (userId) => {
    try {
      const cartItems = await cartRepository.findByUserId(userId);
      
      // Calculate totals
      const total = cartItems.reduce((sum, item) => {
        return sum + (item.coffee.price * item.quantity);
      }, 0);

      const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        items: cartItems,
        summary: {
          total_items: totalItems,
          total_amount: parseFloat(total.toFixed(2)),
          items_count: cartItems.length
        }
      };

    } catch (error) {
      console.error('CartService - Error getting cart:', error);
      throw new Error('Failed to retrieve cart');
    }
  },

  // Add item to cart
  addToCart: async (userId, cartData) => {
    try {
      const { coffee_id, quantity = 1 } = cartData;

      // Validate input
      if (!coffee_id) {
        throw new Error('Coffee ID is required');
      }

      if (quantity < 1) {
        throw new Error('Quantity must be at least 1');
      }

      // Check if coffee exists and is available
      const coffee = await coffeeRepository.findById(coffee_id);
      if (!coffee) {
        throw new Error('Coffee not found');
      }

      if (!coffee.is_available) {
        throw new Error('Coffee is not available');
      }

      if (coffee.stock_quantity < quantity) {
        throw new Error(`Only ${coffee.stock_quantity} items available in stock`);
      }

      // Check if item already in cart
      const existingCartItem = await cartRepository.findByUserAndCoffee(userId, coffee_id);
      
      if (existingCartItem) {
        // Update quantity if already in cart
        const newQuantity = existingCartItem.quantity + quantity;
        
        if (coffee.stock_quantity < newQuantity) {
          throw new Error(`Cannot add more items. Only ${coffee.stock_quantity} available in stock`);
        }

        return await cartRepository.updateQuantity(existingCartItem._id, newQuantity);
      } else {
        // Add new item to cart
        return await cartRepository.create({
          user_id: userId,
          coffee_id: coffee_id,
          quantity: quantity
        });
      }

    } catch (error) {
      console.error('CartService - Error adding to cart:', error);
      throw error;
    }
  },

  // Update cart item quantity
  updateCartItem: async (userId, cartItemId, quantity) => {
    try {
      if (quantity < 1) {
        throw new Error('Quantity must be at least 1');
      }

      // Get cart item to verify ownership and check coffee stock
      const cartItem = await cartRepository.findByUserId(userId);
      const targetItem = cartItem.find(item => item._id.toString() === cartItemId);
      
      if (!targetItem) {
        throw new Error('Cart item not found');
      }

      // Check stock availability
      const coffee = await coffeeRepository.findById(targetItem.coffee_id);
      if (coffee.stock_quantity < quantity) {
        throw new Error(`Only ${coffee.stock_quantity} items available in stock`);
      }

      return await cartRepository.updateQuantity(cartItemId, quantity);

    } catch (error) {
      console.error('CartService - Error updating cart item:', error);
      throw error;
    }
  },

  // Remove item from cart
  removeFromCart: async (userId, cartItemId) => {
    try {
      // Verify the cart item belongs to the user
      const cartItems = await cartRepository.findByUserId(userId);
      const itemExists = cartItems.some(item => item._id.toString() === cartItemId);
      
      if (!itemExists) {
        throw new Error('Cart item not found');
      }

      const deleted = await cartRepository.delete(cartItemId);
      if (!deleted) {
        throw new Error('Failed to remove item from cart');
      }

      return { message: 'Item removed from cart successfully' };

    } catch (error) {
      console.error('CartService - Error removing from cart:', error);
      throw error;
    }
  },

  // Clear user's cart
  clearCart: async (userId) => {
    try {
      const deletedCount = await cartRepository.clearByUserId(userId);
      return { 
        message: 'Cart cleared successfully',
        deleted_count: deletedCount
      };

    } catch (error) {
      console.error('CartService - Error clearing cart:', error);
      throw new Error('Failed to clear cart');
    }
  }
};