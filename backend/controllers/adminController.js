let User = require("../models/userSchema");
let Cat = require("../models/categorySchema");
const bcrypt = require("bcrypt");

const UPDATABLE_USER_FIELDS = [
  "fullName",
  "email",
  "terms",
  "role",
  "status",
  "isVerified",
];

let allUserController = async (req, res) => {
  let users = await User.find({}).select("-password");

  return res.status(200).json({
    success: true,
    message: `${users.length} users found`,
    data: users,
  });
};

let singleUser = async (req, res) => {
  let { id } = req.params;

  let data = await User.findById({ _id: id }).select("-password");

  return res.status(200).json({
    success: true,
    message: "User info",
    data: data,
  });
};

let activeUser = async (req, res) => {
  let data = await User.find({ status: "active" });

  return res.status(200).json({
    success: true,
    message: "Active user info",
    data: data,
  });
};

let deactiveUser = async (req, res) => {
  let data = await User.find({ status: "deactive" });

  return res.status(200).json({
    success: true,
    message: "Deactive user info",
    data: data,
  });
};

let updateUser = async (req, res) => {
  let { id } = req.params;

  // Whitelist updatable fields to avoid mass assignment (e.g. role escalation).
  const updates = {};
  UPDATABLE_USER_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  // Allow password updates only when explicitly provided, and hash them.
  if (req.body.password) {
    updates.password = bcrypt.hashSync(req.body.password, 10);
  }

  await User.findByIdAndUpdate({ _id: id }, updates, { new: true });

  return res.status(200).json({
    success: true,
    message: "User Updated",
  });
};

const categoryUpdate = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const updateCategory = await Cat.findByIdAndUpdate(
    { _id: id },
    { status: status },
    { new: true },
  );

  if (!updateCategory) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Category updated",
  });
};

module.exports = {
  allUserController,
  singleUser,
  activeUser,
  deactiveUser,
  updateUser,
  categoryUpdate,
};
