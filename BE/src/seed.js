import { MongoClient, ObjectId } from 'mongodb';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

// Încărcăm variabilele de mediu din .env
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
// Dacă în .env ai DB_NAME, îl folosim, altfel folosim 'coffee_shop'
const DB_NAME = process.env.DB_NAME || 'coffee_shop';

// --- Datele Inițiale (Produse) ---
const coffees = [
  {
    _id: new ObjectId(),
    name: 'Ethiopia Yirgacheffe',
    description: 'O cafea vibrantă cu note florale și citrice, perfectă pentru filtrare.',
    roast: 'light',
    price: 65.00,
    weight_grams: 250,
    stock_quantity: 20,
    is_available: true,
    country: 'Ethiopia',
    region: 'Gedeo Zone',
    farm: 'Cooperativa Yirgacheffe',
    process: 'washed',
    tasting_notes: 'Iasomie, Bergamotă, Lămâie',
    image: 'https://images.unsplash.com/photo-1559496417-e7f25cb247f3?auto=format&fit=crop&q=80&w=800',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    _id: new ObjectId(),
    name: 'Colombia Huila Supremo',
    description: 'Corp echilibrat cu dulceață de caramel și aciditate fructată.',
    roast: 'medium',
    price: 58.00,
    weight_grams: 250,
    stock_quantity: 15,
    is_available: true,
    country: 'Colombia',
    region: 'Huila',
    farm: 'Diverse mici ferme',
    process: 'washed',
    tasting_notes: 'Caramel, Cireșe, Ciocolată',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    _id: new ObjectId(),
    name: 'Brazil Santos',
    description: 'O cafea clasică, cu note de nuci și ciocolată, aciditate scăzută.',
    roast: 'medium_dark',
    price: 45.00,
    weight_grams: 500,
    stock_quantity: 50,
    is_available: true,
    country: 'Brazil',
    region: 'Minas Gerais',
    farm: 'Fazenda Santa Ines',
    process: 'natural',
    tasting_notes: 'Alune, Cacao, Zahăr Brun',
    image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=800',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    _id: new ObjectId(),
    name: 'Sumatra Mandheling',
    description: 'Corp plin, arome pământii și condimentate. Intensă și complexă.',
    roast: 'dark',
    price: 62.00,
    weight_grams: 250,
    stock_quantity: 8,
    is_available: true,
    country: 'Indonesia',
    region: 'North Sumatra',
    farm: 'Cooperativa Ketiara',
    process: 'honey', 
    tasting_notes: 'Condimente, Pământiu, Ciocolată Neagră',
    image: 'https://images.unsplash.com/photo-1511537632536-34a70295626e?auto=format&fit=crop&q=80&w=800',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const seedDatabase = async () => {
  let client;

  try {
    console.log(`🌱 Se conectează la MongoDB: ${MONGODB_URI}`);
    console.log(`🗄️  Baza de date țintă: ${DB_NAME}`);
    
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(DB_NAME);

    // --- 1. Curățare ---
    console.log('🧹 Ștergere date existente...');
    // Ștergem colecțiile pentru a nu avea duplicate sau date vechi
    const collections = ['coffees', 'users', 'addresses', 'inventory_log', 'cart_items', 'orders', 'order_items', 'reviews'];
    
    for (const collection of collections) {
      try {
        await db.collection(collection).drop();
      } catch (e) {
        // Ignorăm eroarea dacă colecția nu există încă
      }
    }

    // --- 2. Inserare Produse ---
    console.log('☕ Inserare cafele...');
    await db.collection('coffees').insertMany(coffees);

    // --- 3. Inserare Loguri Inventar ---
    console.log('📦 Creare loguri de inventar inițial...');
    const inventoryLogs = coffees.map(coffee => ({
      coffee_id: coffee._id,
      change_amount: coffee.stock_quantity,
      new_stock_level: coffee.stock_quantity,
      reason: 'purchase', 
      notes: 'Initial stock seeding',
      created_at: new Date().toISOString()
    }));
    await db.collection('inventory_log').insertMany(inventoryLogs);

    // --- 4. Creare Utilizatori (Admin & Customer) ---
    console.log('👤 Creare utilizatori (Admin & Customer)...');
    
    // Generăm hash-uri pentru parole
    const hashedUserPass = await bcrypt.hash('password123', 12);
    const hashedAdminPass = await bcrypt.hash('admin123', 12);

    // User: Customer
    await db.collection('users').insertOne({
      _id: new ObjectId(),
      email: 'test@example.com',
      password_hash: hashedUserPass,
      first_name: 'Test',
      last_name: 'Customer',
      role: 'customer',
      phone: '0722123456',
      is_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // User: Admin
    await db.collection('users').insertOne({
      _id: new ObjectId(),
      email: 'admin@example.com',
      password_hash: hashedAdminPass,
      first_name: 'Super',
      last_name: 'Admin',
      role: 'admin',
      phone: '0722000000',
      is_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    console.log('\n✨ Baza de date a fost populată cu succes! ✨');
    console.log('------------------------------------------------');
    console.log('🔑 Credențiale pentru testare:');
    console.log('   Client: test@example.com  / password123');
    console.log('   Admin:  admin@example.com / admin123');
    console.log('------------------------------------------------');

  } catch (error) {
    console.error('❌ Eroare la popularea bazei de date:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('👋 Conexiunea la MongoDB a fost închisă.');
    }
    process.exit(0);
  }
};

seedDatabase();