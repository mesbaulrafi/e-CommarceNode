const express = require("express");
const {
  createCategory,
  getAllCategory,
  createSubCategory,
  getAllSubCategory,
  getAllCategoryWiseSubCategory,
  getAllOwnerWiseSubCategory,
} = require("../controllers/vendorController");
const {
  allProducts,
  createProduct,
  deleteProduct,
  categoryWiseProduct,
  subCategoryWiseProduct,
  ownerWiseProduct,
  bulkProductUpload,
  updateProduct,
} = require("../controllers/productController");
const { createCoupon } = require("../controllers/couponController");
const { authMiddleware } = require("../middlewares/roleMiddleware");
const upload = require("../utils/imageStorage");
const router = express.Router();

// Mutations require a vendor or admin access token.
const requireVendorOrAdmin = authMiddleware(["vendor", "admin"]);

// Category and sub category
router.post("/create/category", requireVendorOrAdmin, createCategory);
router.get("/all/category", getAllCategory);
router.post("/create/sub-category", requireVendorOrAdmin, createSubCategory);
// Alias matching sirfile's route path for compatibility
router.post("/create/subcategory", requireVendorOrAdmin, createSubCategory);
router.get("/all/sub-category", getAllSubCategory);
router.get("/all/category/:id/sub-category", getAllCategoryWiseSubCategory);
router.get("/all/user/:id/category", getAllOwnerWiseSubCategory);

// Product
router.post(
  "/create/product",
  requireVendorOrAdmin,
  upload.array("image"),
  createProduct,
);
router.get("/all/product", allProducts);
router.delete("/product/delete/:id", requireVendorOrAdmin, deleteProduct);
router.get("/product/category/:id", categoryWiseProduct);
router.get("/product/subcategory/:id", subCategoryWiseProduct);
router.get("/product/owner/:id", ownerWiseProduct);
router.post(
  "/bulk/product",
  requireVendorOrAdmin,
  upload.single("file"),
  bulkProductUpload,
);
router.post(
  "/single/product/upload/:id",
  requireVendorOrAdmin,
  upload.array("photo"),
  updateProduct,
);

// Coupon
router.post("/create/coupon", requireVendorOrAdmin, createCoupon);

module.exports = router;
