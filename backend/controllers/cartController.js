let Product = require("../models/productSchema");
let Cart = require("../models/cartSchema");

let createCart = async (req, res) => {
  let { productId, quantity = 1 } = req.body;
  // Derive the acting user from the verified token instead of trusting req.body.
  const owner = req.user._id;
  const requestedQuantity = Number(quantity) > 0 ? Number(quantity) : 1;

  if (!productId) {
    return res.status(400).json({
      success: false,
      message: "Invalid Data",
    });
  }

  let existingProduct = await Product.findOne({ _id: productId });
  if (!existingProduct) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  const availableStock = existingProduct.stock || 0;
  let existingCart = await Cart.findOne({ productId: productId, owner: owner });

  if (existingCart) {
    let total = existingCart.quantity + requestedQuantity;
    if (total > availableStock) {
      return res.status(400).json({
        success: false,
        message: "Out of Stock",
      });
    }
    existingCart.quantity = total;
    await existingCart.save();
    return res.status(201).json({
      success: true,
      message: "Cart added",
    });
  }

  if (availableStock >= requestedQuantity) {
    let cart = new Cart({
      productId: productId,
      quantity: requestedQuantity,
      owner: owner,
    });

    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Cart added",
    });
  } else {
    return res.status(400).json({
      success: false,
      message: "Out of Stock",
    });
  }
};

let increDecre = async (req, res) => {
  let { cartId, quantity, type } = req.body;
  // Derive the acting user from the verified token instead of trusting req.body.
  const owner = req.user._id;
  const amount = Number(quantity) > 0 ? Number(quantity) : 1;

  if (!cartId) {
    return res.status(400).json({
      success: false,
      message: "Invalid Data",
    });
  }

  let existingCart = await Cart.findOne({ _id: cartId, owner: owner }).populate(
    "productId",
  );

  if (!existingCart) {
    return res.status(404).json({
      success: false,
      message: "Cart not found",
    });
  }

  if (type == "plus") {
    const availableStock = existingCart.productId?.stock || 0;
    const total = existingCart.quantity + amount;

    if (total > availableStock) {
      return res.status(400).json({
        success: false,
        message: "Out of Stock",
      });
    }

    existingCart.quantity = total;
  } else {
    const newQuantity = existingCart.quantity - amount;

    if (newQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity value must be greater then 1",
      });
    }

    existingCart.quantity = newQuantity;
  }

  await existingCart.save();

  return res.status(201).json({
    success: true,
    message: "Cart updated",
  });
};

let getCart = async (req, res) => {
  // Derive the acting user from the verified token instead of trusting req.body.
  const owner = req.user._id;

  let carts = await Cart.find({ owner: owner }).populate("productId");

  return res.status(200).json({
    success: true,
    message: "All Cart",
    cart: carts,
  });
};

module.exports = { createCart, increDecre, getCart };
