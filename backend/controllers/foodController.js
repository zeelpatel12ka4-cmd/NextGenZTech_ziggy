const Food = require("../models/foodModel");
const Restaurant = require("../models/restaurantModel");
const fs = require("fs");
const path = require("path");

// @desc    Add a new food item
// @route   POST /api/food/add
// @access  Private (Owner only)
const addFood = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ success: false, message: "Please fill all required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Please upload a food image" });
    }

    // Find owner's restaurant
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found for this account" });
    }

    const food = await Food.create({
      name,
      description,
      price: Number(price),
      category,
      image: req.file.filename,
      restaurantId: restaurant._id,
    });

    return res.status(201).json({ success: true, message: "Food item added successfully", food });
  } catch (error) {
    console.error("Add food error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get all food items for logged-in owner's restaurant
// @route   GET /api/food/my-menu
// @access  Private (Owner only)
const getMyMenu = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    const menu = await Food.find({ restaurantId: restaurant._id });
    return res.json({ success: true, menu });
  } catch (error) {
    console.error("Get my menu error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Edit food item
// @route   PUT /api/food/edit/:id
// @access  Private (Owner only)
const editFood = async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const foodId = req.params.id;

    // Check if food exists
    const food = await Food.findById(foodId);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }

    // Verify owner owns this food's restaurant
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant || food.restaurantId.toString() !== restaurant._id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to modify this item" });
    }

    food.name = name || food.name;
    food.description = description || food.description;
    food.price = price ? Number(price) : food.price;
    food.category = category || food.category;

    if (req.file) {
      // Delete old image file if it exists
      const oldImagePath = path.join(__dirname, "../uploads", food.image);
      if (fs.existsSync(oldImagePath)) {
        try {
          fs.unlinkSync(oldImagePath);
        } catch (err) {
          console.error("Failed to delete old food image:", err);
        }
      }
      food.image = req.file.filename;
    }

    const updatedFood = await food.save();
    return res.json({ success: true, message: "Food item updated successfully", food: updatedFood });
  } catch (error) {
    console.error("Edit food error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Delete food item
// @route   DELETE /api/food/delete/:id
// @access  Private (Owner only)
const deleteFood = async (req, res) => {
  try {
    const foodId = req.params.id;

    const food = await Food.findById(foodId);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant || food.restaurantId.toString() !== restaurant._id.toString()) {
      return res.status(403).json({ success: false, message: "You are not authorized to delete this item" });
    }

    // Delete image file from upload folder
    const imagePath = path.join(__dirname, "../uploads", food.image);
    if (fs.existsSync(imagePath)) {
      try {
        fs.unlinkSync(imagePath);
      } catch (err) {
        console.error("Failed to delete food image file:", err);
      }
    }

    await Food.findByIdAndDelete(foodId);
    return res.json({ success: true, message: "Food item deleted successfully" });
  } catch (error) {
    console.error("Delete food error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get menu for a restaurant (Public)
// @route   GET /api/food/restaurant/:restaurantId
// @access  Public
const getRestaurantMenu = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const menu = await Food.find({ restaurantId });
    return res.json({ success: true, menu });
  } catch (error) {
    console.error("Get restaurant menu error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  addFood,
  getMyMenu,
  editFood,
  deleteFood,
  getRestaurantMenu,
};
