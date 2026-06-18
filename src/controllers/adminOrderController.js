const adminOrderService = require("../services/adminOrderService");

const getAllOrders = async (req, res) => {
  try {
    const result = await adminOrderService.getAllOrders();
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const result = await adminOrderService.getOrderById(req.params.orderId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch order",
      error: error.message,
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const result = await adminOrderService.updateOrderStatus(
      req.params.orderId,
      req.body?.status
    );
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update order status",
      error: error.message,
    });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const result = await adminOrderService.deleteOrder(req.params.orderId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete order",
      error: error.message,
    });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
