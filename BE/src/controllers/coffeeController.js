import { coffeeService } from '../services/coffeeService.js';

export const coffeeController = {
  // Get all coffees with optional filters
  getAllCoffees: async (req, res) => {
    try {
      console.log('📦 Fetching coffees with filters:', req.query);
      
      const result = await coffeeService.getAllCoffees(req.query);
      
      res.json({
        success: true,
        message: 'Coffees retrieved successfully',
        data: result,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getAllCoffees:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve coffees',
        timestamp: new Date().toISOString()
      });
    }
  },

  // Get coffee by ID
  getCoffeeById: async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`📦 Fetching coffee with ID: ${id}`);
      
      const coffee = await coffeeService.getCoffeeById(id);
      
      res.json({
        success: true,
        message: 'Coffee retrieved successfully',
        data: coffee,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - getCoffeeById:', error);
      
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

  // Create new coffee
  createCoffee: async (req, res) => {
    try {
      console.log('🆕 Creating new coffee:', req.body);
      
      const newCoffee = await coffeeService.createCoffee(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Coffee created successfully',
        data: newCoffee,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - createCoffee:', error);
      res.status(400).json({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  },

  // Update coffee
  updateCoffee: async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`✏️ Updating coffee ${id}:`, req.body);
      
      const updatedCoffee = await coffeeService.updateCoffee(id, req.body);
      
      res.json({
        success: true,
        message: 'Coffee updated successfully',
        data: updatedCoffee,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - updateCoffee:', error);
      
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

  // Delete coffee
  deleteCoffee: async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting coffee with ID: ${id}`);
      
      const result = await coffeeService.deleteCoffee(id);
      
      res.json({
        success: true,
        message: result.message,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ Controller Error - deleteCoffee:', error);
      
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
  }
};