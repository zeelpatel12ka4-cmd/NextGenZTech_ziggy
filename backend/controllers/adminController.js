const Restaurant = require("../models/restaurantModel");
const Order = require("../models/orderModel");
const User = require("../models/userModel");

// @desc    Get platform-wide dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getPlatformStats = async (req, res) => {
  try {
    const totalRestaurants = await Restaurant.countDocuments();
    const totalCustomers = await User.countDocuments({ role: "customer" });
    const paidOrders = await Order.find({ $or: [{ paymentStatus: true }, { paymentMethod: "cod" }] });

    const totalOrders = paidOrders.length;
    const totalRevenue = paidOrders.reduce((acc, o) => acc + o.totalAmount, 0);

    // Simple group by for order statistics (recent orders or active restaurant overview)
    return res.json({
      success: true,
      stats: {
        totalRestaurants,
        totalCustomers,
        totalOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error("Get platform stats error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    List all pending applications
// @route   GET /api/admin/applications
// @access  Private (Admin only)
const getPendingApplications = async (req, res) => {
  try {
    const applications = await Restaurant.find({ status: "pending" }).populate("ownerId", "name email");
    return res.json({ success: true, applications });
  } catch (error) {
    console.error("Get pending applications error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Approve or reject a restaurant application
// @route   PUT /api/admin/applications/:id
// @access  Private (Admin only)
const processApplication = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const { id } = req.params;

    if (!status || !["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Please provide a valid status ('approved' or 'rejected')" });
    }

    if (status === "rejected" && !rejectionReason) {
      return res.status(400).json({ success: false, message: "Please provide a reason for rejection" });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant application not found" });
    }

    restaurant.status = status;
    restaurant.rejectionReason = status === "rejected" ? rejectionReason : null;
    await restaurant.save();

    return res.json({
      success: true,
      message: `Restaurant has been successfully ${status}`,
      restaurant,
    });
  } catch (error) {
    console.error("Process application error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get all restaurants (for overview list)
// @route   GET /api/admin/restaurants
// @access  Private (Admin only)
const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().populate("ownerId", "name email");
    return res.json({ success: true, restaurants });
  } catch (error) {
    console.error("Get all restaurants error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Toggle a restaurant's active status
// @route   PUT /api/admin/restaurants/:id/toggle
// @access  Private (Admin only)
const toggleRestaurantActive = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findById(id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found" });
    }

    if (restaurant.status !== "approved") {
      return res.status(400).json({ success: false, message: "Only approved restaurants can be activated/deactivated" });
    }

    restaurant.isActive = !restaurant.isActive;
    await restaurant.save();

    return res.json({
      success: true,
      message: `Restaurant has been ${restaurant.isActive ? "activated" : "deactivated"}`,
      restaurant,
    });
  } catch (error) {
    console.error("Toggle restaurant status error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getPlatformStats,
  getPendingApplications,
  processApplication,
  getAllRestaurants,
  toggleRestaurantActive,
};
