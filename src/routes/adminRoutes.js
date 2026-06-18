const express = require("express");

const { protect } = require("../middlewares/authMiddleware");
const { adminOnly } = require("../middlewares/adminMiddleware");
const {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
} = require("../controllers/adminUserController");
const {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
} = require("../controllers/adminOrderController");

const router = express.Router();
// Admin User Management Routes
router.get("/users", protect, adminOnly, getAllUsers);
router.get("/users/:userId", protect, adminOnly, getUserById);
router.patch("/users/:userId/role", protect, adminOnly, updateUserRole);
router.delete("/users/:userId", protect, adminOnly, deleteUser);

// Admin Order Management Routes
router.get("/orders", protect, adminOnly, getAllOrders);
router.get("/orders/:orderId", protect, adminOnly, getOrderById);
router.patch("/orders/:orderId/status", protect, adminOnly, updateOrderStatus);
router.delete("/orders/:orderId", protect, adminOnly, deleteOrder);

module.exports = router;
