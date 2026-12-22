// 404 handler for unmatched routes.
const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Central JSON error formatter.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.status || err.statusCode || 500;
  let message = err.message || "Something went wrong";

  if (err.name === "MulterError") {
    status = 400;
    message = err.message || "File upload error";
  } else if (err.name === "ValidationError") {
    status = 400;
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid resource id";
  } else if (err.code === 11000) {
    status = 409;
    message = "Duplicate value already exists";
  } else if (status >= 500) {
    console.error(err);
    message = "Internal server error";
  }

  return res.status(status).json({
    success: false,
    message,
  });
};

module.exports = { notFoundHandler, errorHandler };
