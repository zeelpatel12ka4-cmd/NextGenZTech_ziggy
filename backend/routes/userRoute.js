const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getUserCart,
  addToCart,
  clearCart,
} = require("../controllers/userController");
const { verifyToken } = require("../middleware/auth");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Private/Protected user profile & cart routes
router.get("/profile", verifyToken, getUserProfile);
router.put("/profile", verifyToken, updateUserProfile);
router.get("/cart", verifyToken, getUserCart);
router.post("/cart/add", verifyToken, addToCart);
router.post("/cart/clear", verifyToken, clearCart);

module.exports = router;
