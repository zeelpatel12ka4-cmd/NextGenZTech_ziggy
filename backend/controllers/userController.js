const User = require("../models/userModel");
const Restaurant = require("../models/restaurantModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Register a new customer
// @route   POST /api/user/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Please provide name, email, and password" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "customer",
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        cartData: user.cartData,
        address: user.address,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Auth user & get token (login)
// @route   POST /api/user/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // If the user is a restaurant owner, verify application status
    if (user.role === "restaurant_owner") {
      const restaurant = await Restaurant.findOne({ ownerId: user._id });
      if (!restaurant) {
        return res.status(404).json({ success: false, message: "No restaurant found associated with this account" });
      }

      if (restaurant.status === "pending") {
        return res.status(403).json({
          success: false,
          status: "pending",
          message: "Your application is under review",
        });
      }

      if (restaurant.status === "rejected") {
        return res.status(403).json({
          success: false,
          status: "rejected",
          message: `Your application has been rejected: ${restaurant.rejectionReason}`,
          rejectionReason: restaurant.rejectionReason,
        });
      }
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        cartData: user.cartData,
        address: user.address,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, user });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.name = req.body.name || user.name;
    user.address = req.body.address !== undefined ? req.body.address : user.address;

    const updatedUser = await user.save();
    return res.json({
      success: true,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        cartData: updatedUser.cartData,
        address: updatedUser.address,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get user cart data
// @route   GET /api/user/cart
// @access  Private
const getUserCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, cartData: user.cartData || {} });
  } catch (error) {
    console.error("Get cart error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Add/Update item in cart
// @route   POST /api/user/cart/add
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { foodId, quantity } = req.body;
    if (!foodId || quantity === undefined) {
      return res.status(400).json({ success: false, message: "Please provide foodId and quantity" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Set cartData map
    const cart = user.cartData || new Map();
    if (quantity <= 0) {
      cart.delete(foodId);
    } else {
      cart.set(foodId, quantity);
    }

    user.cartData = cart;
    await user.save();

    return res.json({ success: true, message: "Cart updated successfully", cartData: user.cartData });
  } catch (error) {
    console.error("Add to cart error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Clear user cart
// @route   POST /api/user/cart/clear
// @access  Private
const clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.cartData = new Map();
    await user.save();

    return res.json({ success: true, message: "Cart cleared successfully", cartData: {} });
  } catch (error) {
    console.error("Clear cart error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getUserCart,
  addToCart,
  clearCart,
};
