import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectToDatabase } from './config/database.js';
import coffeeRoutes from './routes/coffeeRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import addressRoutes from './routes/addressRoutes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
connectToDatabase();

// ✅ Set JWT_SECRET if not in .env
if (!process.env.JWT_SECRET) {
  console.warn('⚠️ JWT_SECRET not set in .env, using default (unsafe for production!)');
  process.env.JWT_SECRET = 'coffee_shop_dev_secret_key_change_in_production';
}

// ✅ Optional: Add request logging middleware (helpful for debugging)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// Routes 
app.use('/api/coffees', coffeeRoutes);      // Public coffee routes
app.use('/api/reviews', reviewRoutes);      // Public/Private review routes  
app.use('/api/auth', authRoutes);           // Public auth routes
app.use('/api/cart', cartRoutes);           // Private cart routes (needs auth)
app.use('/api/orders', orderRoutes);        // Public order routes
app.use('/api/addresses', addressRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '☕ Coffee Shop API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    services: {
      database: 'connected',
      authentication: 'enabled',
      cart: 'enabled',
      reviews: 'enabled'
    }
  });
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Coffee Shop API Documentation',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (requires auth)'
      },
      coffees: {
        getAll: 'GET /api/coffees',
        getOne: 'GET /api/coffees/:id',
        create: 'POST /api/coffees (admin)',
        update: 'PUT /api/coffees/:id (admin)',
        delete: 'DELETE /api/coffees/:id (admin)'
      },
      cart: {
        getCart: 'GET /api/cart (requires auth)',
        addItem: 'POST /api/cart/items (requires auth)',
        updateItem: 'PUT /api/cart/items/:id (requires auth)',
        removeItem: 'DELETE /api/cart/items/:id (requires auth)',
        clearCart: 'DELETE /api/cart (requires auth)'
      },
      reviews: {
        getByCoffee: 'GET /api/reviews/coffee/:id',
        create: 'POST /api/reviews (requires auth)',
        delete: 'DELETE /api/reviews/:id (requires auth)'
      }
    }
  });
});

// ✅ 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    suggestion: 'Visit GET /api for available endpoints',
    timestamp: new Date().toISOString()
  });
});

// ✅ Global error handler
app.use((error, req, res, next) => {
  console.error('🚨 Global Error Handler:', error);
  
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';
  
  res.status(statusCode).json({
    success: false,
    message: message,
    error: process.env.NODE_ENV === 'development' ? {
      stack: error.stack,
      name: error.name
    } : undefined,
    timestamp: new Date().toISOString()
  });
});

export default app;