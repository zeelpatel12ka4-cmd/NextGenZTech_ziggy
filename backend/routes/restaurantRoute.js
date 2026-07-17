const express = require("express");
const router = express.Router();
const { applyRestaurant, getMyRestaurant, getRestaurantStats, getAllApprovedRestaurants, getRestaurantById } = require("../controllers/restaurantController");
const { verifyToken, checkRole } = require("../middleware/auth");
const upload = require("../middleware/multer");

// Public route to get all approved/active restaurants
router.get("/all", getAllApprovedRestaurants);

// Restaurant Owner protected routes (Registered before /:id to avoid CastError conflicts)
router.get("/my-restaurant", verifyToken, checkRole(["restaurant_owner"]), getMyRestaurant);
router.get("/stats", verifyToken, checkRole(["restaurant_owner"]), getRestaurantStats);

// Apply/Signup for restaurant is a public route with a file upload field
router.post("/apply", upload.single("logoImage"), applyRestaurant);

router.get("/:id", getRestaurantById);

module.exports = router;
