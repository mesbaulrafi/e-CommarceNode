const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");

// Resolve the uploads folder relative to this file so it works from any cwd.
const uploadsPath = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadsPath, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsPath);
  },
  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `eco-${Date.now()}-${crypto.randomUUID()}${extension}`);
  },
});

const allowedImageMimeTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

const fileFilter = (req, file, cb) => {
  if (allowedImageMimeTypes.includes(file.mimetype)) {
    return cb(null, true);
  }
  const error = new Error("Only image files are allowed");
  error.status = 400;
  return cb(error);
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: fileFilter,
});

module.exports = { upload, uploadsPath };
