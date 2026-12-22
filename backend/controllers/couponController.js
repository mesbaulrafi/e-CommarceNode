let User = require("../models/userSchema");
let Coupon = require("../models/couponSchema");

let createCoupon = async (req, res) => {
  let { code, couponType, couponAmount, minimumAmount, owner } = req.body;

  let existingCoupon = await Coupon.findOne({ code: code });

  if (existingCoupon) {
    return res.status(400).json({
      success: false,
      message: "Coupon already exists",
    });
  }

  let user = await User.findOne({ _id: owner });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  if (user.role != "vendor") {
    return res.status(401).json({
      success: false,
      message: "You are not authorized",
    });
  }

  const parsedMinimumAmount = Number(minimumAmount);

  let coupon = new Coupon({
    code: code,
    couponType: couponType,
    couponAmount: couponAmount,
    minimumAmount:
      Number.isFinite(parsedMinimumAmount) && parsedMinimumAmount > 0
        ? parsedMinimumAmount
        : 0,
    owner: owner,
  });

  await coupon.save();

  return res.status(201).json({
    success: true,
    message: "Coupon Created",
  });
};

module.exports = { createCoupon };
