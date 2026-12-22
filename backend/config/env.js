const path = require("path");
const dotenv = require("dotenv");

// Load the .env file that sits next to the backend folder (regardless of cwd).
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const REQUIRED_ENV_KEYS = [
  "MONGODB_URL",
  "JWT_VERIFY_SECRET",
  "NODEMAILER_EMAIL",
  "NODEMAILER_PASS",
];

const missingEnvKeys = REQUIRED_ENV_KEYS.filter((key) => !process.env[key]);

if (missingEnvKeys.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvKeys.join(", ")}. ` +
      "Please add them to backend/.env before starting the server.",
  );
}

module.exports = { REQUIRED_ENV_KEYS };
