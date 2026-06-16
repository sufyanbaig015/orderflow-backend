const prisma = require("../config/prisma");
// CreateOrder Route
const createOrder = async (req, res) => {
  try {
    const { item, quantity, totalPrice, shippingAddress } = req.body;

    if (req.user.role !== "CUSTOMER") {
      return res.status(403).json({
        message: "Only customers can create orders",
      });
    }

    if (!item || !quantity || !totalPrice || !shippingAddress) {
      return res.status(400).json({
        message: "Item, quantity, totalPrice and shippingAddress are required",
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than 0",
      });
    }

    const order = await prisma.order.create({
      data: {
        item: item,
        quantity: quantity,
        customerId: req.user.id,
        totalPrice: totalPrice,
        shippingAddress: shippingAddress,
        },
    });

    res.status(201).json({
      message: "Order created successfully",
      order: order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
// MyOrders Route
const getMyOrders = async (req, res) => {
    try {
      if (req.user.role !== "CUSTOMER") {
        return res.status(403).json({
          message: "Only customers can view their own orders",
        });
      }
  
      const orders = await prisma.order.findMany({
        where: {
          customerId: req.user.id,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
  
      res.status(200).json({
        message: "Orders fetched successfully",
        orders,
      });
    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };
// GetMyOrderById Route
  const getMyOrderById = async (req, res) => {
    try {
      if (req.user.role !== "CUSTOMER") {
        return res.status(403).json({
          message: "Only customers can view their own orders",
        });
      }
  
      const orderId = Number(req.params.orderId);
  
      if (!orderId) {
        return res.status(400).json({
          message: "Invalid order id",
        });
      }
  
      const order = await prisma.order.findFirst({
        where: {
          id: orderId,
          customerId: req.user.id,
        },
      });
  
      if (!order) {
        return res.status(404).json({
          message: "Order not found",
        });
      }
  
      res.status(200).json({
        message: "Order fetched successfully",
        order,
      });
    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderById,
};