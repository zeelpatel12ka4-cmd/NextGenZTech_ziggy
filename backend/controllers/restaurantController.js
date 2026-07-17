const Restaurant = require("../models/restaurantModel");
const User = require("../models/userModel");
const Order = require("../models/orderModel");
const bcrypt = require("bcryptjs");

// @desc    Register a new restaurant owner and create a restaurant application
// @route   POST /api/restaurant/apply
// @access  Public (with file upload for logoImage)
const applyRestaurant = async (req, res) => {
  try {
    const { name, email, password, restaurantName, cuisineType, address } = req.body;

    if (!name || !email || !password || !restaurantName || !cuisineType || !address) {
      return res.status(400).json({ success: false, message: "Please provide all required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a restaurant logo image" });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    // Hash owner password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with role restaurant_owner
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "restaurant_owner",
    });

    // Create pending restaurant application
    const restaurant = await Restaurant.create({
      name: restaurantName,
      cuisineType,
      address,
      logoImage: req.file.filename,
      ownerId: user._id,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully! Your account is pending review.",
      restaurant,
    });
  } catch (error) {
    console.error("Apply restaurant error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get restaurant info for logged-in owner
// @route   GET /api/restaurant/my-restaurant
// @access  Private (Owner only)
const getMyRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found for this user" });
    }
    return res.json({ success: true, restaurant });
  } catch (error) {
    console.error("Get my restaurant error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get stats for owner dashboard
// @route   GET /api/restaurant/stats
// @access  Private (Owner only)
const getRestaurantStats = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    // Find all paid or COD orders for this restaurant
    const orders = await Order.find({ restaurantId: restaurant._id, $or: [{ paymentStatus: true }, { paymentMethod: "cod" }] });

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);
    const pendingOrdersCount = await Order.countDocuments({
      restaurantId: restaurant._id,
      orderStatus: "Food Processing",
      $or: [{ paymentStatus: true }, { paymentMethod: "cod" }],
    });

    return res.json({
      success: true,
      stats: {
        totalOrders,
        totalRevenue,
        pendingOrders: pendingOrdersCount,
      },
    });
  } catch (error) {
    console.error("Get restaurant stats error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get all approved and active restaurants
// @route   GET /api/restaurant/all
// @access  Public
const getAllApprovedRestaurants = async (req, res) => {
  try {
    const { search, cuisine } = req.query;
    let query = { status: "approved", isActive: true };

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    if (cuisine) {
      query.cuisineType = { $regex: cuisine, $options: "i" };
    }

    const restaurants = await Restaurant.find(query);
    return res.json({ success: true, restaurants });
  } catch (error) {
    console.error("Get all approved restaurants error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get a single restaurant by ID
// @route   GET /api/restaurant/:id
// @access  Public
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }
    return res.json({ success: true, restaurant });
  } catch (error) {
    console.error("Get restaurant by id error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  applyRestaurant,
  getMyRestaurant,
  getRestaurantStats,
  getAllApprovedRestaurants,
  getRestaurantById,
};
