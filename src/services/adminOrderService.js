const prisma = require("../config/prisma");
const { ALLOWED_ORDER_STATUSES } = require("../constants/orderStatus");
const parseId = require("../utils/parseId");

const customerSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
};

const getAllOrders = async () => {
  const orders = await prisma.order.findMany({
    include: { customer: { select: customerSelect } },
    orderBy: { createdAt: "desc" },
  });

  return {
    status: 200,
    body: {
      message: "Orders fetched successfully",
      count: orders.length,
      orders,
    },
  };
};

const getOrderById = async (orderIdParam) => {
  const parsed = parseId(orderIdParam, "Invalid order ID");
  if (!parsed.ok) return parsed;

  const order = await prisma.order.findUnique({
    where: { id: parsed.id },
    include: { customer: { select: customerSelect } },
  });

  if (!order) {
    return { status: 404, body: { message: "Order not found" } };
  }

  return {
    status: 200,
    body: { message: "Order fetched successfully", order },
  };
};

const updateOrderStatus = async (orderIdParam, status) => {
  const parsed = parseId(orderIdParam, "Invalid order ID");
  if (!parsed.ok) return parsed;

  if (!status || typeof status !== "string") {
    return { status: 400, body: { message: "Status is required" } };
  }

  const normalizedStatus = status.toUpperCase();

  if (!ALLOWED_ORDER_STATUSES.includes(normalizedStatus)) {
    return {
      status: 400,
      body: {
        message:
          "Status must be PENDING, PROCESSING, SHIPPED, DELIVERED, or CANCELLED",
      },
    };
  }

  const existingOrder = await prisma.order.findUnique({
    where: { id: parsed.id },
  });

  if (!existingOrder) {
    return { status: 404, body: { message: "Order not found" } };
  }

  const order = await prisma.order.update({
    where: { id: parsed.id },
    data: { status: normalizedStatus },
    include: { customer: { select: customerSelect } },
  });

  return {
    status: 200,
    body: { message: "Order status updated successfully", order },
  };
};

const deleteOrder = async (orderIdParam) => {
  const parsed = parseId(orderIdParam, "Invalid order ID");
  if (!parsed.ok) return parsed;

  const existingOrder = await prisma.order.findUnique({
    where: { id: parsed.id },
  });

  if (!existingOrder) {
    return { status: 404, body: { message: "Order not found" } };
  }

  if (existingOrder.status !== "PENDING") {
    return { status: 400, body: { message: "Only pending orders can be deleted" } };
  }

  await prisma.order.delete({ where: { id: parsed.id } });

  return {
    status: 200,
    body: { message: "Order deleted successfully" },
  };
};

module.exports = {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
