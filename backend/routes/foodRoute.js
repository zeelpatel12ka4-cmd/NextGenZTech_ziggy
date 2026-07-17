const express = require("express");
const router = express.Router();
const { addFood, getMyMenu, editFood, deleteFood, getRestaurantMenu } = require("../controllers/foodController");
const { verifyToken, checkRole } = require("../middleware/auth");
const upload = require("../middleware/multer");

// Public route to view restaurant menu
router.get("/restaurant/:restaurantId", getRestaurantMenu);

// Restaurant Owner menu actions
router.post("/add", verifyToken, checkRole(["restaurant_owner"]), upload.single("image"), addFood);
router.get("/my-menu", verifyToken, checkRole(["restaurant_owner"]), getMyMenu);
router.put("/edit/:id", verifyToken, checkRole(["restaurant_owner"]), upload.single("image"), editFood);
router.delete("/delete/:id", verifyToken, checkRole(["restaurant_owner"]), deleteFood);

module.exports = router;
