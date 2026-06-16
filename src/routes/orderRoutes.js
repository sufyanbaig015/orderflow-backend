const express = require("express");
const { createOrder, getMyOrders, getMyOrderById } = require("../controllers/orderController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/my-orders/:orderId", protect, getMyOrderById); 
module.exports = router;