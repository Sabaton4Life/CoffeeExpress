import { coffeeRepository } from '../repositories/coffeeRepository.js';

export const coffeeService = {
  // Get all coffees with filtering and pagination
  getAllCoffees: async (filters = {}) => {
    try {
      const { 
        roast, 
        country, 
        minPrice, 
        maxPrice, 
        available,
        search,
        page = 1,
        limit = 10
      } = filters;

      // Build MongoDB filter
      let mongoFilter = {};

      if (roast) mongoFilter.roast = roast;
      if (country) mongoFilter.country = { $regex: country, $options: 'i' };
      if (available !== undefined) mongoFilter.is_available = available === 'true';
      
      // Price range filter
      if (minPrice || maxPrice) {
        mongoFilter.price = {};
        if (minPrice) mongoFilter.price.$gte = parseFloat(minPrice);
        if (maxPrice) mongoFilter.price.$lte = parseFloat(maxPrice);
      }
      
      // Search in name, description, or tasting notes
      if (search) {
        mongoFilter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tasting_notes: { $regex: search, $options: 'i' } }
        ];
      }

      // Get coffees and total count
      const [coffees, total] = await Promise.all([
        coffeeRepository.findAll(mongoFilter),
        coffeeRepository.count(mongoFilter)
      ]);

      return {
        items: coffees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        filters: Object.keys(filters).length > 0 ? filters : undefined
      };

    } catch (error) {
      console.error('CoffeeService - Error getting all coffees:', error);
      throw new Error('Failed to retrieve coffees');
    }
  },

  // Get coffee by ID
  getCoffeeById: async (coffeeId) => {
    try {
      if (!coffeeId) {
        throw new Error('Coffee ID is required');
      }

      const coffee = await coffeeRepository.findById(coffeeId);
      
      if (!coffee) {
        throw new Error(`Coffee with ID ${coffeeId} not found`);
      }

      return coffee;

    } catch (error) {
      console.error('CoffeeService - Error getting coffee by ID:', error);
      throw error;
    }
  },

  // Create new coffee
  // Înlocuiește doar funcția createCoffee cu:
createCoffee: async (coffeeData) => {
  try {
    // Basic validation
    const requiredFields = ['name', 'price', 'roast', 'country'];
    const missingFields = requiredFields.filter(field => !coffeeData[field]);
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Check if coffee with same name already exists
    const existingCoffees = await coffeeRepository.findAll({
      name: { $regex: `^${coffeeData.name}$`, $options: 'i' }
    });

    if (existingCoffees.length > 0) {
      throw new Error('Coffee with this name already exists');
    }

    // Set defaults - REMOVED manual ID generation
    const coffeeWithDefaults = {
      ...coffeeData,
      stock_quantity: coffeeData.stock_quantity || 0,
      is_available: coffeeData.is_available !== undefined ? coffeeData.is_available : true,
      weight_grams: coffeeData.weight_grams || 250
    };

    return await coffeeRepository.create(coffeeWithDefaults);

  } catch (error) {
    console.error('CoffeeService - Error creating coffee:', error);
    throw error;
  }
},

  // Update coffee
  updateCoffee: async (coffeeId, updateData) => {
    try {
      // Check if coffee exists
      const existingCoffee = await coffeeRepository.findById(coffeeId);
      if (!existingCoffee) {
        throw new Error('Coffee not found');
      }

      return await coffeeRepository.update(coffeeId, updateData);

    } catch (error) {
      console.error('CoffeeService - Error updating coffee:', error);
      throw error;
    }
  },

  // Delete coffee
  deleteCoffee: async (coffeeId) => {
    try {
      // Check if coffee exists
      const existingCoffee = await coffeeRepository.findById(coffeeId);
      if (!existingCoffee) {
        throw new Error('Coffee not found');
      }

      const deleted = await coffeeRepository.delete(coffeeId);
      if (!deleted) {
        throw new Error('Failed to delete coffee');
      }

      return { message: 'Coffee deleted successfully' };

    } catch (error) {
      console.error('CoffeeService - Error deleting coffee:', error);
      throw error;
    }
  }
};