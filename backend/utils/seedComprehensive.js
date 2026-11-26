require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Item = require('../models/Item');

const comprehensiveSeed = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce_db';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB for comprehensive catalog seeding...');

    // 1. Ensure Manager User
    const managerEmail = (process.env.MANAGER_EMAIL || 'manager@ecommerce.com').toLowerCase();
    let manager = await User.findOne({ email: managerEmail });
    if (!manager) {
      manager = await User.create({
        name: 'Store Manager',
        email: managerEmail,
        password: process.env.MANAGER_PASSWORD || 'manager123456',
        role: 'manager'
      });
      console.log('Manager user created successfully.');
    }

    // 2. Clear existing categories and items to have a clean, rich catalog
    await Item.deleteMany({});
    await Category.deleteMany({});
    console.log('Cleaned old catalog data.');

    // 3. Define 6 distinct categories
    const categoriesData = [
      {
        name: 'Electronics & Gadgets',
        description: 'Next-gen smartphones, laptops, audio systems, and smart tech devices.',
        imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&auto=format&fit=crop&q=80'
      },
      {
        name: 'Fashion & Apparel',
        description: 'Modern trendy apparel, stylish jackets, cotton basics, and casual outfits.',
        imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop&q=80'
      },
      {
        name: 'Watches & Accessories',
        description: 'Luxury analog watches, smart bands, polarized sunglasses, and leather wallets.',
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'
      },
      {
        name: 'Footwear & Sneakers',
        description: 'Athletic running shoes, casual street sneakers, and premium leather boots.',
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80'
      },
      {
        name: 'Home & Kitchen',
        description: 'Artisanal coffee makers, kitchenware, ergonomic desks, and interior decor.',
        imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80'
      },
      {
        name: 'Gaming & Setup',
        description: 'Mechanical keyboards, gaming mice, headsets, and battle-station accessories.',
        imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80'
      }
    ];

    const insertedCategories = await Category.insertMany(categoriesData);
    console.log(`Inserted ${insertedCategories.length} categories.`);

    const catMap = {};
    insertedCategories.forEach((c) => {
      catMap[c.name] = c._id;
    });

    // 4. Define rich collection of Items with images, descriptions, prices and stock quantities
    const itemsData = [
      // Electronics
      {
        name: 'Sony WH-1000XM5 Wireless Headphones',
        description: 'Industry-leading noise cancellation with 2 processors, 8 microphones, and crystal-clear hands-free calling.',
        price: 348.00,
        quantity: 14,
        category: catMap['Electronics & Gadgets'],
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Apple MacBook Air 15" M3 Space Grey',
        description: 'Supercharged by the M3 chip with an 18-hour battery life, 15.3-inch Liquid Retina display, and 1080p FaceTime HD camera.',
        price: 1299.00,
        quantity: 6,
        category: catMap['Electronics & Gadgets'],
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Ultra-Wide Curved Gaming Monitor 34"',
        description: 'WQHD 3440x1440 resolution, 165Hz refresh rate, 1ms response time, and HDR400 for immersive gaming and productivity.',
        price: 499.50,
        quantity: 9,
        category: catMap['Electronics & Gadgets'],
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Mirrorless 4K Digital Camera Pro',
        description: '24.2 MP full-frame sensor with 4K HDR recording, real-time eye autofocus, and 5-axis image stabilization.',
        price: 899.99,
        quantity: 4,
        category: catMap['Electronics & Gadgets'],
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },

      // Fashion & Apparel
      {
        name: 'Heavyweight Cotton Oversized Hoodie',
        description: 'Pre-shrunk 450 GSM organic French terry cotton with a relaxed silhouette and double-layered warm hood.',
        price: 68.00,
        quantity: 35,
        category: catMap['Fashion & Apparel'],
        imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Classic Vintage Denim Trucker Jacket',
        description: '100% durable cotton denim with button flap chest pockets and adjustable waist tabs for timeless streetwear.',
        price: 89.90,
        quantity: 20,
        category: catMap['Fashion & Apparel'],
        imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Minimalist Merino Wool Crewneck Sweater',
        description: 'Spun from ultra-fine Australian merino wool, offering breathable natural insulation and refined drape.',
        price: 79.50,
        quantity: 18,
        category: catMap['Fashion & Apparel'],
        imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },

      // Watches & Accessories
      {
        name: 'Automatic Chronograph Leather Watch',
        description: 'Self-winding Japanese mechanical movement with sapphire crystal glass and genuine Italian calfskin leather strap.',
        price: 245.00,
        quantity: 12,
        category: catMap['Watches & Accessories'],
        imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Smart AMOLED Fitness Tracker Active',
        description: 'Continuous heart rate, SpO2 monitoring, built-in GPS, 5 ATM water resistance, and 14-day battery life.',
        price: 129.00,
        quantity: 28,
        category: catMap['Watches & Accessories'],
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Polarized Aviator Sunglasses Gold',
        description: 'Titanium gold-tone frame with UV400 polarized emerald lenses to eliminate glare and enhance clarity.',
        price: 65.00,
        quantity: 22,
        category: catMap['Watches & Accessories'],
        imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },

      // Footwear
      {
        name: 'Nike Air Max Red Heritage Edition',
        description: 'Legendary visible air cushioning unit, breathable mesh upper, and high-traction rubber outsole.',
        price: 165.00,
        quantity: 16,
        category: catMap['Footwear & Sneakers'],
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Retro High Street Basketball Sneakers',
        description: 'Premium leather panels, padded ankle collar, and retro two-tone styling for everyday street fashion.',
        price: 135.00,
        quantity: 10,
        category: catMap['Footwear & Sneakers'],
        imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Handcrafted Suede Desert Chukka Boots',
        description: 'Water-resistant natural suede with crepe rubber sole, offering lightweight all-day comfort and rustic style.',
        price: 140.00,
        quantity: 8,
        category: catMap['Footwear & Sneakers'],
        imageUrl: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },

      // Home & Kitchen
      {
        name: 'Espresso Maker with High-Pressure Steam Wand',
        description: '15-bar professional pump system for rich crema espresso, lattes, and microfoam cappuccinos at home.',
        price: 185.00,
        quantity: 11,
        category: catMap['Home & Kitchen'],
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Artisan Matte Black Ceramic Table Lamp',
        description: 'Hand-thrown textured ceramic base with linen drum shade and warm dimmable Edison LED bulb.',
        price: 75.00,
        quantity: 15,
        category: catMap['Home & Kitchen'],
        imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Stainless Steel Chef Knife & Sheath 8"',
        description: 'High-carbon German steel blade with ergonomic pakkawood handle, razor-sharp edge retention for effortless slicing.',
        price: 52.00,
        quantity: 25,
        category: catMap['Home & Kitchen'],
        imageUrl: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },

      // Gaming & Setup
      {
        name: 'Custom RGB Hot-Swappable Mechanical Keyboard',
        description: 'Gateron Pro Yellow pre-lubed linear switches, PBT dye-sub keycaps, aluminum frame, and sound-dampening foam.',
        price: 119.00,
        quantity: 20,
        category: catMap['Gaming & Setup'],
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      },
      {
        name: 'Ultra-Lightweight Wireless Gaming Mouse (58g)',
        description: '26K DPI optical sensor, optical switches, sub-1ms wireless latency, and 80-hour battery life.',
        price: 89.99,
        quantity: 30,
        category: catMap['Gaming & Setup'],
        imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
        isAvailable: true
      }
    ];

    const insertedItems = await Item.insertMany(itemsData);
    console.log(`Successfully seeded ${insertedItems.length} items with images and stock quantities!`);

    console.log('Seeding finished successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

comprehensiveSeed();

