const Order = require("../models/orderModel");
const Food = require("../models/foodModel");
const Restaurant = require("../models/restaurantModel");
const User = require("../models/userModel");
const razorpayInstance = require("../config/razorpay");
const crypto = require("crypto");

// @desc    Place a new order (creates a Razorpay order & unpaid DB order)
// @route   POST /api/order/place
// @access  Private (Customer only)
const placeOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart items are missing" });
    }

    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: "Delivery address is required" });
    }

    // Resolve food item details from database to secure the prices
    const resolvedItems = [];
    let totalAmount = 0;
    let restaurantId = null;

    for (const item of items) {
      const foodItem = await Food.findById(item.foodId);
      if (!foodItem) {
        return res.status(404).json({ success: false, message: `Food item ${item.name} not found` });
      }

      if (!restaurantId) {
        restaurantId = foodItem.restaurantId;
      } else if (restaurantId.toString() !== foodItem.restaurantId.toString()) {
        return res.status(400).json({ success: false, message: "Items must be from the same restaurant" });
      }

      const itemCost = foodItem.price * item.quantity;
      totalAmount += itemCost;

      resolvedItems.push({
        foodId: foodItem._id,
        name: foodItem.name,
        price: foodItem.price,
        quantity: item.quantity,
      });
    }

    // Add delivery fee (e.g., flat 40 INR)
    const deliveryFee = 40;
    const finalAmount = totalAmount + deliveryFee;

    // Create Order based on Payment Method
    if (paymentMethod === "cod") {
      const order = await Order.create({
        customerId: req.user._id,
        restaurantId,
        items: resolvedItems,
        totalAmount: finalAmount,
        paymentStatus: false,
        paymentMethod: "cod",
        razorpayOrderId: `cod_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        deliveryAddress,
      });

      return res.status(201).json({
        success: true,
        orderId: order._id,
        isCod: true,
        message: "Order placed successfully using Cash on Delivery!",
      });
    }

    // Create Razorpay Order (Online Payment)
    const options = {
      amount: Math.round(finalAmount * 100), // amount in paise
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`,
    };

    let razorpayOrder;
    try {
      razorpayOrder = await razorpayInstance.orders.create(options);
    } catch (rzpErr) {
      console.error("Razorpay order creation error:", rzpErr);
      return res.status(500).json({
        success: false,
        message: "Failed to generate Razorpay order. Make sure API keys are valid.",
        error: rzpErr.message,
      });
    }

    // Create order document in database (with paymentStatus: false)
    const order = await Order.create({
      customerId: req.user._id,
      restaurantId,
      items: resolvedItems,
      totalAmount: finalAmount,
      paymentStatus: false,
      razorpayOrderId: razorpayOrder.id,
      deliveryAddress,
    });

    return res.status(201).json({
      success: true,
      orderId: order._id,
      razorpayOrder,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
    });
  } catch (error) {
    console.error("Place order error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Verify Razorpay signature and update order to paid
// @route   POST /api/order/verify
// @access  Private (Customer only)
const verifyOrder = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing Razorpay response details" });
    }

    // Check if the order exists in our database
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Corresponding order not found in platform" });
    }

    // Securely verify signature on server side
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "placeholder_secret";
    
    // Check if keys are placeholders for local developer testing
    const isPlaceholderMode = keySecret === "placeholder_secret" || keySecret === "rzp_test_placeholder_key_secret";
    if (isPlaceholderMode && razorpay_signature === "mock_signature") {
      console.log("Local development mock checkout bypass activated.");
    } else {
      const shasum = crypto.createHmac("sha256", keySecret);
      shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
      const digest = shasum.digest("hex");

      if (digest !== razorpay_signature) {
        return res.status(400).json({ success: false, message: "Payment verification failed. Invalid signature." });
      }
    }

    // Update order status to paid
    order.paymentStatus = true;
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    // Clear user's cart in DB
    const user = await User.findById(req.user._id);
    if (user) {
      user.cartData = new Map();
      await user.save();
    }

    return res.json({
      success: true,
      message: "Payment verified and order placed successfully",
      orderId: order._id,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get order history for customer
// @route   GET /api/order/customer
// @access  Private (Customer only)
const getCustomerOrders = async (req, res) => {
  try {
    // Only return paid orders or COD orders
    const orders = await Order.find({ customerId: req.user._id, $or: [{ paymentStatus: true }, { paymentMethod: "cod" }] })
      .populate("restaurantId", "name logoImage")
      .sort({ createdAt: -1 });

    return res.json({ success: true, orders });
  } catch (error) {
    console.error("Get customer orders error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get orders for owner's restaurant
// @route   GET /api/order/restaurant
// @access  Private (Owner only)
const getRestaurantOrders = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found for this account" });
    }

    // Only return paid orders or COD orders
    const orders = await Order.find({ restaurantId: restaurant._id, $or: [{ paymentStatus: true }, { paymentMethod: "cod" }] })
      .populate("customerId", "name email address")
      .sort({ createdAt: -1 });

    return res.json({ success: true, orders });
  } catch (error) {
    console.error("Get restaurant orders error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Update order delivery status
// @route   PUT /api/order/status
// @access  Private (Owner only)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, orderStatus } = req.body;

    if (!orderId || !orderStatus) {
      return res.status(400).json({ success: false, message: "Please provide orderId and orderStatus" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Verify owner owns the restaurant for this order
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant || order.restaurantId.toString() !== restaurant._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to update this order" });
    }

    order.orderStatus = orderStatus;
    await order.save();

    return res.json({ success: true, message: "Order status updated successfully", order });
  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  placeOrder,
  verifyOrder,
  getCustomerOrders,
  getRestaurantOrders,
  updateOrderStatus,
};
