require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Item = require('../models/Item');
const Order = require('../models/Order');

const seedData = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce_db';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Ensure Manager User exists
    const managerEmail = (process.env.MANAGER_EMAIL || 'manager@ecommerce.com').toLowerCase();
    const existingManager = await User.findOne({ email: managerEmail });

    if (!existingManager) {
      await User.create({
        name: 'Store Manager',
        email: managerEmail,
        password: process.env.MANAGER_PASSWORD || 'manager123456',
        role: 'manager'
      });
      console.log(`Default Manager created: ${managerEmail} / ${process.env.MANAGER_PASSWORD || 'manager123456'}`);
    } else {
      console.log(`Manager already exists: ${managerEmail}`);
    }

    // 2. Seed Categories if empty
    const categoryCount = await Category.countDocuments();
    let categories = [];
    if (categoryCount === 0) {
      categories = await Category.insertMany([
        {
          name: 'Electronics',
          description: 'Smartphones, Laptops, Audio & Gadgets',
          imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=80'
        },
        {
          name: 'Fashion & Apparel',
          description: 'Trendy clothing, shoes & everyday styles',
          imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=80'
        },
        {
          name: 'Home & Kitchen',
          description: 'Modern essentials for cozy living and culinary art',
          imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80'
        },
        {
          name: 'Accessories',
          description: 'Watches, bags, sunglasses & lifestyle accessories',
          imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80'
        }
      ]);
      console.log(`Seeded ${categories.length} categories.`);
    } else {
      categories = await Category.find();
    }

    // 3. Seed Items if empty
    const itemCount = await Item.countDocuments();
    if (itemCount === 0 && categories.length > 0) {
      const elecCat = categories.find((c) => c.name === 'Electronics') || categories[0];
      const fashionCat = categories.find((c) => c.name === 'Fashion & Apparel') || categories[0];
      const homeCat = categories.find((c) => c.name === 'Home & Kitchen') || categories[0];
      const accCat = categories.find((c) => c.name === 'Accessories') || categories[0];

      await Item.insertMany([
        {
          name: 'Wireless Noise-Cancelling Headphones',
          description: 'Premium acoustic sound with deep bass and up to 30 hours of continuous battery life.',
          price: 149.99,
          quantity: 25,
          category: elecCat._id,
          imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
          isAvailable: true
        },
        {
          name: 'Ultra-Slim Gaming Laptop',
          description: 'Powerful processor, high-refresh display, and blazing fast graphics for creators and gamers.',
          price: 1199.00,
          quantity: 8,
          category: elecCat._id,
          imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
          isAvailable: true
        },
        {
          name: 'Smart Fitness Watch Series X',
          description: 'Heart rate tracking, GPS navigation, water resistance, and crisp AMOLED display.',
          price: 189.50,
          quantity: 40,
          category: accCat._id,
          imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
          isAvailable: true
        },
        {
          name: 'Classic Minimalist Leather Watch',
          description: 'Genuine leather strap paired with a durable stainless steel casing for timeless elegance.',
          price: 85.00,
          quantity: 18,
          category: accCat._id,
          imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80',
          isAvailable: true
        },
        {
          name: 'Premium Cotton Casual Hoodie',
          description: 'Breathable, ultra-soft heavyweight organic cotton designed for everyday casual comfort.',
          price: 54.99,
          quantity: 60,
          category: fashionCat._id,
          imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&auto=format&fit=crop&q=80',
          isAvailable: true
        },
        {
          name: 'Ceramic Drip Coffee Maker Set',
          description: 'Artisan pour-over ceramic carafe with precision stainless steel filter for true coffee connoisseurs.',
          price: 42.00,
          quantity: 15,
          category: homeCat._id,
          imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
          isAvailable: true
        }
      ]);
      console.log('Seeded sample items successfully.');
    }

    const extraItems = [
      {
        name: 'Portable Waterproof Bluetooth Speaker',
        description: 'Compact wireless speaker with deep bass, IP67 water resistance, and 20-hour battery life.',
        price: 79.99,
        quantity: 32,
        category: categories.find((c) => c.name === 'Electronics')?.['_id'] || categories[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Ultra HD Action Camera Adventure Kit',
        description: '4K action camera with electronic stabilization, waterproof housing, and a complete helmet mounting kit.',
        price: 129.00,
        quantity: 18,
        category: categories.find((c) => c.name === 'Electronics')?.['_id'] || categories[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Minimalist Canvas Travel Backpack',
        description: 'Durable everyday backpack with a padded laptop compartment, water bottle pocket, and ergonomic straps.',
        price: 64.50,
        quantity: 24,
        category: categories.find((c) => c.name === 'Accessories')?.['_id'] || categories[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Rose Gold Stainless Steel Bracelet',
        description: 'Elegant adjustable bracelet with a polished rose-gold finish and refined everyday comfort.',
        price: 38.00,
        quantity: 45,
        category: categories.find((c) => c.name === 'Accessories')?.['_id'] || categories[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Performance Running Sneakers',
        description: 'Lightweight breathable running shoes with responsive cushioning and a flexible traction outsole.',
        price: 92.00,
        quantity: 27,
        category: categories.find((c) => c.name === 'Fashion & Apparel')?.['_id'] || categories[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Double-Walled Insulated Coffee Tumbler',
        description: 'Vacuum-insulated stainless steel tumbler that keeps drinks hot or cold and fits standard cup holders.',
        price: 29.99,
        quantity: 50,
        category: categories.find((c) => c.name === 'Home & Kitchen')?.['_id'] || categories[0]._id,
        imageUrl: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      }
    ];

    await Item.bulkWrite(extraItems.map((item) => ({
      updateOne: {
        filter: { name: item.name },
        update: { $setOnInsert: item },
        upsert: true
      }
    })));
    console.log(`Ensured ${extraItems.length} additional items are available.`);

    console.log('Database seeding process completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();

