let axios = require("axios");
let Cart = require("../models/cartSchema");
let Coupon = require("../models/couponSchema");
let Order = require("../models/orderSchema");
let Product = require("../models/productSchema");

const getAamarpayConfig = () => {
  const baseUrl = (
    process.env.AAMARPAY_BASE_URL || "https://sandbox.aamarpay.com"
  ).replace(/\/+$/, "");
  return {
    baseUrl,
    storeId: process.env.AAMARPAY_STORE_ID,
    signatureKey: process.env.AAMARPAY_SIGNATURE_KEY,
  };
};

let paymentController = async (req, res) => {
  let {
    desc,
    cus_name,
    cus_email,
    cus_add1,
    cus_add2,
    cus_city,
    cus_state,
    cus_postcode,
    cus_phone,
    coupon,
  } = req.body;

  // Derive the acting user from the verified token instead of trusting req.body.
  const owner = req.user._id;

  let findCart = await Cart.find({ owner: owner })
    .populate("productId")
    .lean();

  let total = 0;

  findCart.map((item) => {
    if (!item.productId) return;
    const discountPrice = item.productId.discountPrice || 0;
    if (item.productId.discountType == "percent") {
      let afterDiscount =
        ((item.productId.price * discountPrice) / 100) * item.quantity;
      total += afterDiscount;
    } else {
      let afterDiscount =
        (item.productId.price - discountPrice) * item.quantity;
      total += afterDiscount;
    }
  });

  if (coupon) {
    let existingCoupon = await Coupon.findOne({ code: coupon });

    if (!existingCoupon) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon",
      });
    }

    if (total < existingCoupon.minimumAmount) {
      return res.status(400).json({
        success: false,
        message: "Please add more amount",
      });
    }

    if (existingCoupon.couponType == "percent") {
      let afterDiscount = (total * existingCoupon.couponAmount) / 100;
      total = total - afterDiscount;
    } else {
      total = total - existingCoupon.couponAmount;
    }

    if (total < 0) total = 0;
  }

  const tran_id = String(Date.now());
  const { baseUrl, storeId, signatureKey } = getAamarpayConfig();
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  try {
    const paymentData = {
      store_id: storeId,
      tran_id: tran_id,
      success_url: `${frontendUrl}/payment/success`,
      fail_url: `${frontendUrl}/payment/failed`,
      cancel_url: `${frontendUrl}/payment/cancel`,
      amount: total,
      currency: "BDT",
      signature_key: signatureKey,
      desc: desc,
      cus_name: cus_name,
      cus_email: cus_email,
      cus_add1: cus_add1,
      cus_add2: cus_add2,
      cus_city: cus_city,
      cus_state: cus_state,
      cus_postcode: cus_postcode,
      cus_country: "Bangladesh",
      cus_phone: cus_phone,
      type: "json",
    };

    const response = await axios.post(`${baseUrl}/jsonpost.php`, paymentData, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    let order = new Order({
      tran_id: tran_id,
      owner: owner,
      amount: total,
      coupon: coupon,
      desc: desc,
      products: findCart,
    });

    await order.save();

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Payment Error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Payment initialization failed",
      error: error.response?.data || error.message,
    });
  }
};

let paymentVerify = async (req, res) => {
  let { id } = req.params;
  const owner = req.user._id;
  const { baseUrl, storeId, signatureKey } = getAamarpayConfig();

  const response = await axios.get(
    `${baseUrl}/api/v1/trxcheck/request.php?request_id=${encodeURIComponent(id)}&store_id=${encodeURIComponent(storeId)}&signature_key=${encodeURIComponent(signatureKey)}&type=json`,
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  const existingOrder = await Order.findOne({ tran_id: id, owner: owner });

  if (!existingOrder) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  let updatedOrder = existingOrder;

  if (response.data.pay_status == "Successful") {
    updatedOrder = await Order.findOneAndUpdate(
      { tran_id: id, owner: owner },
      { status: "PAID" },
      { new: true },
    );
    await Cart.deleteMany({ owner: owner });
  } else if (response.data.pay_status == "Failed") {
    updatedOrder = await Order.findOneAndUpdate(
      { tran_id: id, owner: owner },
      { status: "FAILED" },
      { new: true },
    );
  }

  return res.status(200).json({
    success: true,
    message: "Updated",
    data: updatedOrder,
  });
};

let reOrder = async (req, res) => {
  let { orderId } = req.body;
  const owner = req.user._id;

  if (!orderId) {
    return res.status(400).json({
      success: false,
      message: "Order id is required",
    });
  }

  let orderData = await Order.findOne({ _id: orderId, owner: owner });

  if (!orderData) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  await Promise.all(
    orderData.products.map(async (item) => {
      const productId = item.productId?._id || item.productId;
      if (!productId) return;

      let existingProduct = await Product.findOne({ _id: productId });
      if (!existingProduct) return;

      if (existingProduct.stock >= item.quantity) {
        let existingCart = await Cart.findOne({
          productId: productId,
          owner: owner,
        });
        if (existingCart) {
          existingCart.quantity = existingCart.quantity + item.quantity;
          await existingCart.save();
        } else {
          let newCart = new Cart({
            productId: productId,
            quantity: item.quantity,
            owner: owner,
          });
          await newCart.save();
        }
      }
    }),
  );

  return res.status(200).json({
    success: true,
    message: "Reorder completed",
  });
};

module.exports = { paymentController, paymentVerify, reOrder };
