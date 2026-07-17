const express = require("express");
const router = express.Router();
const {
  getPlatformStats,
  getPendingApplications,
  processApplication,
  getAllRestaurants,
  toggleRestaurantActive,
} = require("../controllers/adminController");
const { verifyToken, checkRole } = require("../middleware/auth");

// Super Admin protected routes only
router.get("/stats", verifyToken, checkRole(["super_admin"]), getPlatformStats);
router.get("/applications", verifyToken, checkRole(["super_admin"]), getPendingApplications);
router.put("/applications/:id", verifyToken, checkRole(["super_admin"]), processApplication);
router.get("/restaurants", verifyToken, checkRole(["super_admin"]), getAllRestaurants);
router.put("/restaurants/:id/toggle", verifyToken, checkRole(["super_admin"]), toggleRestaurantActive);

module.exports = router;
