const express = require("express");
const { userController } = require("../controllers/userController");
const {
  allProducts,
  getSingleProduct,
  ratingController,
} = require("../controllers/productController");
const {
  getAllCategory,
  getAllSubCategory,
  getAllCategoryWiseSubCategory,
  getAllOwnerWiseSubCategory,
} = require("../controllers/vendorController");
const {
  createCart,
  increDecre,
  getCart,
} = require("../controllers/cartController");
const {
  paymentController,
  paymentVerify,
  reOrder,
} = require("../controllers/paymentController");
const upload = require("../utils/imageStorage");
const router = express.Router();

router.get("/all/user", userController);

// Category and sub category
router.get("/all/category", getAllCategory);
router.get("/all/subcategory", getAllSubCategory);
router.get("/all/category/:id/subcategory", getAllCategoryWiseSubCategory);
router.get("/all/user/:id/category", getAllOwnerWiseSubCategory);

// Product
router.get("/all/product", allProducts);
router.get("/single/product/:slug", getSingleProduct);

// Cart
router.post("/create/cart", createCart);
router.post("/cart/incredecre", increDecre);
router.get("/get/cart", getCart);

// Payment
router.post("/payment", paymentController);
router.post("/reorder", reOrder);
router.get("/payment/verify/:id/:owner", paymentVerify);

// Rating
router.post("/rating", upload.array("photo"), ratingController);

module.exports = router;
