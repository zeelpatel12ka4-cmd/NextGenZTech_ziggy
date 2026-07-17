const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load Environment Variables
dotenv.config();

// Initialize Express App
const app = express();

// Connect to Database
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Import Routes
const userRoute = require("./routes/userRoute");
const restaurantRoute = require("./routes/restaurantRoute");
const foodRoute = require("./routes/foodRoute");
const orderRoute = require("./routes/orderRoute");
const adminRoute = require("./routes/adminRoute");

// Register Routes
app.use("/api/user", userRoute);
app.use("/api/restaurant", restaurantRoute);
app.use("/api/food", foodRoute);
app.use("/api/order", orderRoute);
app.use("/api/admin", adminRoute);

// Base route for sanity check
app.get("/", (req, res) => {
  res.json({ message: "Multi-Restaurant Food Delivery Platform API is running" });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("Centralized Error:", err.stack || err.message);
  
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || "An unexpected server error occurred",
  });
});

// Start Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
