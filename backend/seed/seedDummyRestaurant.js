const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/userModel");
const Restaurant = require("../models/restaurantModel");
const Food = require("../models/foodModel");
const bcrypt = require("bcryptjs");
const path = require("path");

// Load Environment Variables
dotenv.config({ path: path.join(__dirname, "../.env") });

const seedDummyRestaurant = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI environment variable is missing!");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected for seeding dummy restaurant...");

    // 1. Create a dummy Restaurant Owner user
    const ownerEmail = "owner@indiankitchen.com";
    const ownerPassword = "owner123";
    
    let owner = await User.findOne({ email: ownerEmail });
    if (!owner) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(ownerPassword, salt);
      
      owner = await User.create({
        name: "Rajesh Kumar",
        email: ownerEmail,
        password: hashedPassword,
        role: "restaurant_owner",
        address: "Indian Kitchen Staff Quarter",
      });
      console.log("Created Restaurant Owner user account.");
    } else {
      console.log("Restaurant Owner user already exists.");
    }

    // 2. Create an approved Restaurant profile linked to Rajesh
    let restaurant = await Restaurant.findOne({ ownerId: owner._id });
    if (!restaurant) {
      restaurant = await Restaurant.create({
        name: "The Indian Kitchen",
        cuisineType: "Indian",
        address: "456 Spice Avenue, Food Town",
        logoImage: "uploads/logo_dummy.png", // fallback image on client UI
        ownerId: owner._id,
        status: "approved",
        isActive: true,
      });
      console.log("Created approved Restaurant profile.");
    } else {
      console.log("Restaurant profile already exists.");
    }

    // 3. Create dummy Indian menu items under this restaurant
    const foodItems = [
      {
        name: "Butter Chicken",
        description: "Tender chicken cooked in a rich, creamy tomato butter sauce.",
        price: 320,
        category: "Curries",
        image: "uploads/butter_chicken.jpg",
        restaurantId: restaurant._id,
      },
      {
        name: "Garlic Naan",
        description: "Soft, leavened flatbread brushed with fresh garlic butter.",
        price: 60,
        category: "Breads",
        image: "uploads/garlic_naan.jpg",
        restaurantId: restaurant._id,
      },
      {
        name: "Chicken Biryani",
        description: "Aromatic basmati rice cooked with chicken, spices, and saffron.",
        price: 250,
        category: "Rice Dishes",
        image: "uploads/chicken_biryani.jpg",
        restaurantId: restaurant._id,
      },
      {
        name: "Paneer Tikka Masala",
        description: "Marinated cottage cheese cubes grilled and cooked in spiced gravy.",
        price: 280,
        category: "Curries",
        image: "uploads/paneer_tikka.jpg",
        restaurantId: restaurant._id,
      },
    ];

    // Clear existing foods for this restaurant first to avoid duplicates on re-runs
    await Food.deleteMany({ restaurantId: restaurant._id });

    // Seed the food items
    const seededFoods = await Food.insertMany(foodItems);
    console.log(`Seeded ${seededFoods.length} Indian menu items successfully!`);

    console.log("-----------------------------------------");
    console.log("DUMMY RESTAURANT SEED DETAILS:");
    console.log(`Owner Login Email:    ${ownerEmail}`);
    console.log(`Owner Login Password: ${ownerPassword}`);
    console.log(`Restaurant Name:      ${restaurant.name}`);
    console.log("-----------------------------------------");

    process.exit(0);
  } catch (error) {
    console.error("Seeding dummy restaurant failed:", error);
    process.exit(1);
  }
};

seedDummyRestaurant();
