const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const path = require("path");

// Load Environment Variables
dotenv.config({ path: path.join(__dirname, "../.env") });

const seedSuperAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI environment variable is missing!");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected for seeding...");

    // Check if a super_admin already exists
    const adminExists = await User.findOne({ role: "super_admin" });
    if (adminExists) {
      console.log("Super Admin already seeded. Email:", adminExists.email);
      process.exit(0);
    }

    // Default Credentials
    const adminName = "Platform Admin";
    const adminEmail = "admin@ziggy.com";
    const adminPassword = "admin123";

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Create Admin
    const superAdmin = await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "super_admin",
      address: "Admin Head Office",
    });

    console.log("-----------------------------------------");
    console.log("Super Admin seeded successfully!");
    console.log(`Email:    ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log("-----------------------------------------");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedSuperAdmin();
