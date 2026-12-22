require("./config/config");
require("node:dns").setServers(["1.1.1.1", "8.8.8.8"]);

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const authRouter = require("./routes/authRoute");
const userRouter = require("./routes/userRouter");
const adminRouter = require("./routes/adminRouter");
const vendorRouter = require("./routes/vendorRouter");
const mongoDBConfig = require("./config/mongoDBConfig");
const swaggerSpec = require("./config/swagger");
const {
  adminMiddleware,
  userMiddleware,
} = require("./middlewares/roleMiddleware");
const { uploadsPath } = require("./middlewares/upload");
const {
  notFoundHandler,
  errorHandler,
} = require("./middlewares/errorHandler");
const app = express();

app.use(express.json());
app.use(cors());
app.use("/uploads", express.static(uploadsPath));

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userMiddleware, userRouter);
app.use("/api/v1/admin", adminMiddleware, adminRouter);
app.use("/api/v1/vendor", vendorRouter);

// 404 + centralized error handling (must be registered last)
app.use(notFoundHandler);
app.use(errorHandler);

const port = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await mongoDBConfig();
    app.listen(port, () => {
      console.log(`Server is running on port: ${port}`);
      console.log(`Swagger docs: http://localhost:${port}/api-docs`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
