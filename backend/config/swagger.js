const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");

const publicBaseUrl =
  process.env.PUBLIC_BASE_URL ||
  process.env.BACKEND_URL ||
  `http://localhost:${process.env.PORT || 5000}`;

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "My API Documentation",
      version: "1.0.0",
      description:
        "API documentation for User, Admin, Vendor and Authentication APIs",
    },
    servers: [
      {
        url: publicBaseUrl,
        description: "API server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [path.join(__dirname, "../routes/*.js")],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
