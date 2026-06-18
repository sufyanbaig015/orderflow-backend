const prisma = require("../config/prisma");
const { ALLOWED_ROLES } = require("../constants/roles");
const parseId = require("../utils/parseId");

const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    status: 200,
    body: {
      message: "Users fetched successfully",
      count: users.length,
      users,
    },
  };
};

const getUserById = async (userIdParam) => {
  const parsed = parseId(userIdParam, "Invalid user id");
  if (!parsed.ok) return parsed;

  const user = await prisma.user.findUnique({
    where: { id: parsed.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      orders: {
        select: {
          id: true,
          item: true,
          quantity: true,
          totalPrice: true,
          shippingAddress: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) {
    return { status: 404, body: { message: "User not found" } };
  }

  return {
    status: 200,
    body: { message: "User fetched successfully", user },
  };
};

const updateUserRole = async (userIdParam, role, currentUserId) => {
  const parsed = parseId(userIdParam, "Invalid user id");
  if (!parsed.ok) return parsed;

  if (!role || typeof role !== "string") {
    return { status: 400, body: { message: "Role is required" } };
  }

  const normalizedRole = role.toUpperCase();

  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    return { status: 400, body: { message: "Role must be CUSTOMER or ADMIN" } };
  }

  if (currentUserId === parsed.id && normalizedRole !== "ADMIN") {
    return { status: 400, body: { message: "You cannot remove your own admin role" } };
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: parsed.id },
    select: { id: true },
  });

  if (!existingUser) {
    return { status: 404, body: { message: "User not found" } };
  }

  const user = await prisma.user.update({
    where: { id: parsed.id },
    data: { role: normalizedRole },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      updatedAt: true,
    },
  });

  return {
    status: 200,
    body: { message: "User role updated successfully", user },
  };
};

const deleteUser = async (userIdParam, currentUserId) => {
  const parsed = parseId(userIdParam, "Invalid user id");
  if (!parsed.ok) return parsed;

  if (currentUserId === parsed.id) {
    return { status: 400, body: { message: "You cannot delete your own account" } };
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: parsed.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      _count: { select: { orders: true } },
    },
  });

  if (!existingUser) {
    return { status: 404, body: { message: "User not found" } };
  }

  if (existingUser._count.orders > 0) {
    return {
      status: 400,
      body: { message: "Cannot delete user because this user has orders" },
    };
  }

  await prisma.user.delete({ where: { id: parsed.id } });

  return {
    status: 200,
    body: {
      message: "User deleted successfully",
      deletedUser: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
      },
    },
  };
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
};
