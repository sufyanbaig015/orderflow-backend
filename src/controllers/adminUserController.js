const adminUserService = require("../services/adminUserService");

const getAllUsers = async (req, res) => {
  try {
    const result = await adminUserService.getAllUsers();
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const result = await adminUserService.getUserById(req.params.userId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch user",
      error: error.message,
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const result = await adminUserService.updateUserRole(
      req.params.userId,
      req.body?.role,
      req.user.id
    );
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update user role",
      error: error.message,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const result = await adminUserService.deleteUser(req.params.userId, req.user.id);
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete user",
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser,
};
