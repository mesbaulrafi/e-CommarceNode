const Product = require("../models/productSchema");
const Order = require("../models/orderSchema");
const Rating = require("../models/review");
const mongoose = require("mongoose");
const { readSheet } = require("read-excel-file/node");

// create product
const createProduct = async (req, res) => {
  let {
    title,
    description,
    shortDescription,
    price,
    discount,
    discountType,
    discountPrice,
    brand,
    category,
    subCategory,
    isMain,
    owner,
    stock,
  } = req.body;

  if (
    !title ||
    !description ||
    !shortDescription ||
    !price ||
    !discount ||
    !brand ||
    !category ||
    !subCategory
  ) {
    return res.status(400).json({
      success: false,
      message: "Please fill all fields",
    });
  }

  if (discountType && discountPrice) {
    if (discountType == "percent") {
      let afterDiscount = (price * discountPrice) / 100;
      if (afterDiscount >= price) {
        return res.status(400).json({
          success: false,
          message: "Invalid Discount",
        });
      }
    } else {
      if (discountPrice >= price) {
        return res.status(400).json({
          success: false,
          message: "Invalid Discount",
        });
      }
    }
  }

  let images = [];

  req.files.map((item, index) => {
    images.push({
      url: item.path,
      isMain: index == isMain ? true : false,
    });
  });

  let slug = title.toLowerCase().split(" ").join("-");

  let existingProductSlug = await Product.findOne({ slug });
  if (existingProductSlug) {
    return res.status(400).json({
      success: false,
      message: "This product already exist",
    });
  }

  let sku = `eco-${Date.now()}`;

  let existingSku = await Product.findOne({ sku });
  if (existingSku) {
    return res.status(400).json({
      success: false,
      message: "This product already exist",
    });
  }

  let product = await new Product({
    title,
    description,
    shortDescription,
    price,
    discount,
    discountType,
    discountPrice,
    brand,
    category,
    subCategory,
    slug,
    sku,
    images,
    owner,
    stock,
  }).save();

  res.status(201).json({
    success: true,
    message: "Product Created",
    product: product,
  });
};

// all products
const allProducts = async (req, res) => {
  let allProducts = await Product.find({}).populate([
    "category",
    "subCategory",
    "owner",
  ]);

  return res.status(200).json({
    success: true,
    message: "All products",
    count: allProducts.length,
    product: allProducts,
  });
};

// delete product
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  const deletedProduct = await Product.findByIdAndDelete(id);

  if (!deletedProduct) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Product deleted",
    data: deletedProduct,
  });
};

// category wise product
const categoryWiseProduct = async (req, res) => {
  const { id } = req.params;

  let products = await Product.find({ category: id });

  return res.status(200).json({
    success: true,
    message: "Category wise product",
    count: products.length,
    product: products,
  });
};

// sub category wise products
const subCategoryWiseProduct = async (req, res) => {
  const { id } = req.params;

  let products = await Product.find({ subCategory: id });

  return res.status(200).json({
    success: true,
    message: "Subcategory wise product",
    count: products.length,
    product: products,
  });
};

// owner wise products
const ownerWiseProduct = async (req, res) => {
  const { id } = req.params;

  let products = await Product.find({ owner: id });

  return res.status(200).json({
    success: true,
    message: "Owner wise product",
    count: products.length,
    product: products,
  });
};

// Bulk product upload
const schema = {
  title: {
    column: "title",
    type: String,
  },
  description: {
    column: "description",
    type: String,
  },
  shortDescription: {
    column: "shortDescription",
    type: String,
  },
  price: {
    column: "price",
    type: Number,
  },
  discountPrice: {
    column: "discountPrice",
    type: Number,
  },
  stock: {
    column: "stock",
    type: Number,
  },
  status: {
    column: "status",
    type: String,
  },
  images: {
    column: "images.url",
    type: String,
  },
  sku: {
    column: "sku",
    type: String,
  },
  slug: {
    column: "slug",
    type: String,
  },
};

let bulkProductUpload = async (req, res) => {
  const { objects, errors } = await readSheet(req.file.path, { schema });

  if (errors) {
    return res.status(400).json({
      success: false,
      message: "Please upload valid information",
      errors: errors,
    });
  }

  const products = objects.map((item) => {
    return {
      ...item,
      slug: item.slug
        ? item.slug
        : item.title.toLowerCase().split(" ").join("-"),
      sku: item.sku
        ? item.sku
        : `eco-${item.title.substring(0, 4)}-${Date.now()}`,
      images: [
        {
          url: item.images,
          isMain: false,
        },
      ],
    };
  });

  await Product.insertMany(products);

  res.status(201).json({
    success: true,
    message: "All product upload done",
  });
};

// single product by slug
const getSingleProduct = async (req, res) => {
  let { slug } = req.params;

  let product = await Product.findOne({ slug: slug }).populate([
    "category",
    "subCategory",
    "owner",
  ]);

  return res.status(200).json({
    success: true,
    message: "Single Products",
    product: product,
  });
};

// product rating / review
const ratingController = async (req, res) => {
  let { user, productId, rating, comment } = req.body;

  let arr = [];

  req.files?.map((item) => {
    arr.push({
      url: item.path,
    });
  });

  let existingOrder = await Order.findOne({
    owner: user,
    status: "PAID",
    "products.productId._id": new mongoose.Types.ObjectId(productId),
  });

  if (!existingOrder) {
    return res.status(400).json({
      success: false,
      message: "You are not eligible",
    });
  }

  let review = new Rating({
    user: user,
    product: productId,
    rating: rating,
    comment: comment,
    images: arr,
  });

  await review.save();

  res.status(201).json({
    success: true,
    message: "Done",
  });
};

// Fields that may be updated via the update-product endpoint.
const UPDATABLE_PRODUCT_FIELDS = [
  "title",
  "description",
  "shortDescription",
  "price",
  "discount",
  "discountType",
  "discountPrice",
  "brand",
  "category",
  "subCategory",
  "stock",
  "status",
  "owner",
];

// update product controller
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const exProduct = await Product.findOne({ _id: id });

  if (!exProduct) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  if (req.body.sku || req.body.slug) {
    return res.status(400).json({
      success: false,
      message: "SKU or Slug are not update",
    });
  }

  // Apply only whitelisted scalar fields.
  UPDATABLE_PRODUCT_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) {
      exProduct[field] = req.body[field];
    }
  });

  const images = [...exProduct.images];

  if (req.files?.length > 0) {
    req.files.forEach((item) => {
      images.push({
        url: item.path,
        isMain: false,
      });
    });
  }

  // Delete one image by index (index 0 handled correctly; "0" must not be treated as falsy).
  const hasDeleteImage =
    req.body.deleteImage !== undefined &&
    req.body.deleteImage !== null &&
    req.body.deleteImage !== "";

  if (hasDeleteImage) {
    const deleteIndex = Number(req.body.deleteImage);
    if (
      Number.isInteger(deleteIndex) &&
      deleteIndex >= 0 &&
      deleteIndex < images.length
    ) {
      const [removedImage] = images.splice(deleteIndex, 1);
      // If the main image was removed, promote the first remaining image.
      if (removedImage.isMain && images.length > 0) {
        images[0].isMain = true;
      }
    }
  }

  // Set the main image by index (index 0 handled correctly).
  const hasMainImage =
    req.body.isMain !== undefined &&
    req.body.isMain !== null &&
    req.body.isMain !== "";

  if (hasMainImage) {
    const mainIndex = Number(req.body.isMain);
    if (
      Number.isInteger(mainIndex) &&
      mainIndex >= 0 &&
      mainIndex < images.length
    ) {
      images.forEach((item) => {
        item.isMain = false;
      });
      images[mainIndex].isMain = true;
    }
  }

  exProduct.images = images;
  await exProduct.save();

  res.status(200).json({
    success: true,
    message: "Product updated",
  });
};

module.exports = {
  createProduct,
  allProducts,
  deleteProduct,
  categoryWiseProduct,
  subCategoryWiseProduct,
  ownerWiseProduct,
  bulkProductUpload,
  updateProduct,
  getSingleProduct,
  ratingController,
};
