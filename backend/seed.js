const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcrypt");
const dns = require("dns");

const User = require("./models/user");
const Product = require("./models/product");
const Order = require("./models/order");

dotenv.config();

// Fix DNS issues for Atlas
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected for Seeding");

    // Clear existing collections
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log("🧹 Cleared existing database collections");

    // Create default users (hash passwords manually or via pre-save hook)
    // To ensure the pre-save hook runs, we use .create()
    const passwordHash = "password123";

    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: passwordHash,
      isAdmin: true,
    });

    const customerUser = await User.create({
      name: "John Doe",
      email: "john@example.com",
      password: passwordHash,
      isAdmin: false,
    });

    console.log("👤 Created Admin and Customer accounts");

    // Sample Products
    const products = [
      {
        name: "NeoBuds Pro Wireless Earbuds",
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60",
        description: "Experience premium sound with Active Noise Cancelling (ANC), ultra-low latency gaming mode, and dual dynamic drivers. Seamless touch controls and 28 hours of combined battery life with the charging case.",
        brand: "SoundWave",
        category: "Audio",
        price: 7999.00,
        countInStock: 12,
        rating: 4.8,
        numReviews: 24,
      },
      {
        name: "AeroFit AMOLED Smart Watch",
        image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=500&auto=format&fit=crop&q=60",
        description: "Stay tracking with a sleek 1.43-inch crystal AMOLED touch display. Includes 24/7 heart rate tracking, SpO2 monitor, stress sleep scoring, 100+ active sport modes, and GPS routing. IP68 swimming proof.",
        brand: "FitTech",
        category: "Wearables",
        price: 11999.00,
        countInStock: 8,
        rating: 4.5,
        numReviews: 18,
      },
      {
        name: "Apex 75% Mechanical Keyboard",
        image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500&auto=format&fit=crop&q=60",
        description: "Hot-swappable custom linear red switches, sound-dampening foam layers, and stunning per-key RGB backlighting. Features dual-mode wireless 2.4Ghz + Bluetooth connectivity, and a multi-function metal volume wheel.",
        brand: "ApexGear",
        category: "Electronics",
        price: 9499.00,
        countInStock: 5,
        rating: 4.9,
        numReviews: 32,
      },
      {
        name: "Voltaic 20000mAh Power Bank",
        image: "https://images.unsplash.com/photo-1609592424109-dd9892f1b177?w=500&auto=format&fit=crop&q=60",
        description: "High-capacity external battery pack with Power Delivery (PD) 65W fast charging. Powers laptops, tablets, and smartphones. Smart LED digital screen shows charging speeds and remaining power details.",
        brand: "Voltaic",
        category: "Accessories",
        price: 3499.00,
        countInStock: 20,
        rating: 4.6,
        numReviews: 14,
      },
      {
        name: "SoundCore IPX7 Portable Speaker",
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&auto=format&fit=crop&q=60",
        description: "Immersive 360-degree wireless sound with dual active bass radiators and 20W output. IPX7 waterproof housing protects against rain and submersion. Pair two speakers for authentic wireless stereo play.",
        brand: "SoundWave",
        category: "Audio",
        price: 4599.00,
        countInStock: 15,
        rating: 4.7,
        numReviews: 29,
      },
      {
        name: "Nova Foldable Aluminium Laptop Stand",
        image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60",
        description: "Ergonomically designed for maximum comfort. Adjust height and tilt angle to relieve neck fatigue. Made from premium anodized aluminum alloy with protective silicone non-slip pads. Foldable for mobility.",
        brand: "NovaDesk",
        category: "Accessories",
        price: 1999.00,
        countInStock: 25,
        rating: 4.4,
        numReviews: 9,
      },
      {
        name: "Quest ANC Wireless Headphones",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
        description: "Industry-leading over-ear active noise cancelling headphones. Features high-res audio drivers, premium memory foam earcups, ambient transparency mode, and dual voice detection mics. Up to 45 hours playtime.",
        brand: "SoundWave",
        category: "Audio",
        price: 14999.00,
        countInStock: 7,
        rating: 4.9,
        numReviews: 41,
      },
      {
        name: "Lumina RGB Smart Desk Lamp",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=60",
        description: "Smart LED desk lamp with 16 million colors, adjustable colour temperature, touch slider panel, and smart voice capabilities with Alexa and Google Home. Built-in USB charging port for smartphones.",
        brand: "Lumina",
        category: "Electronics",
        price: 2999.00,
        countInStock: 14,
        rating: 4.6,
        numReviews: 19,
      },
      {
        name: "Chronos Slim Fitness Band",
        image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500&auto=format&fit=crop&q=60",
        description: "Sleek and lightweight activity tracker. Features continuous heart rate monitor, SpO2 blood oxygen sensor, active sleep tracker, and customized fitness workout logs. Waterproof body with 14-day charge.",
        brand: "FitTech",
        category: "Wearables",
        price: 4999.00,
        countInStock: 18,
        rating: 4.5,
        numReviews: 22,
      },
      {
        name: "Crux Dual Qi Wireless Charger",
        image: "https://images.unsplash.com/photo-1622445262465-2481c4574875?w=500&auto=format&fit=crop&q=60",
        description: "Qi-certified rapid wireless charger pad. Output 15W high speed charging for two devices simultaneously. Finished with premium textured leather and smart heat protection circuitry.",
        brand: "NovaDesk",
        category: "Accessories",
        price: 3199.00,
        countInStock: 10,
        rating: 4.7,
        numReviews: 15,
      },
    ];

    // Assign the admin user ID to all products
    const sampleProducts = products.map((p) => {
      return { ...p, user: adminUser._id };
    });

    await Product.insertMany(sampleProducts);
    console.log("📦 Loaded 10 sample products into Database");

    console.log("🚀 Database successfully seeded! Exiting...");
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
