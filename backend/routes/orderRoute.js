const express = require("express");
const router = express.Router();
const {
  placeOrder,
  verifyOrder,
  getCustomerOrders,
  getRestaurantOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { verifyToken, checkRole } = require("../middleware/auth");

// Customer Order placement & payment verification
router.post("/place", verifyToken, checkRole(["customer"]), placeOrder);
router.post("/verify", verifyToken, checkRole(["customer"]), verifyOrder);
router.get("/customer", verifyToken, checkRole(["customer"]), getCustomerOrders);

// Owner Order updates & incoming queue
router.get("/restaurant", verifyToken, checkRole(["restaurant_owner"]), getRestaurantOrders);
router.put("/status", verifyToken, checkRole(["restaurant_owner"]), updateOrderStatus);

module.exports = router;
