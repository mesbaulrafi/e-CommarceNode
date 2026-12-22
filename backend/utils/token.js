const jwt = require("jsonwebtoken");

const TOKEN_TYPES = {
  ACCESS: "access",
  VERIFY: "verify",
  RESET: "reset",
};

const DEFAULT_EXPIRES_IN = {
  [TOKEN_TYPES.ACCESS]: "30d",
  [TOKEN_TYPES.VERIFY]: "7d",
  [TOKEN_TYPES.RESET]: "3m",
};

// Resolve the signing secret for each token type. Access/reset fall back to
// JWT_VERIFY_SECRET when their dedicated secrets are not configured.
const getSecret = (type) => {
  switch (type) {
    case TOKEN_TYPES.ACCESS:
      return process.env.JWT_ACCESS_SECRET || process.env.JWT_VERIFY_SECRET;
    case TOKEN_TYPES.VERIFY:
      return process.env.JWT_VERIFY_SECRET;
    case TOKEN_TYPES.RESET:
      return process.env.JWT_RESET_SECRET || process.env.JWT_VERIFY_SECRET;
    default:
      throw new Error(`Unknown token type: ${type}`);
  }
};

// Sign a token with a `type` claim so tokens cannot be reused across flows.
const signToken = (payload, type, expiresIn) => {
  const secret = getSecret(type);
  if (!secret) {
    throw new Error(`No secret configured for token type: ${type}`);
  }
  return jwt.sign(
    { ...payload, type },
    secret,
    { expiresIn: expiresIn || DEFAULT_EXPIRES_IN[type] },
  );
};

// Verify a token and ensure it was issued for the expected flow.
const verifyToken = (token, expectedType) => {
  const secret = getSecret(expectedType);
  if (!secret) {
    throw new Error(`No secret configured for token type: ${expectedType}`);
  }
  const decoded = jwt.verify(token, secret);
  if (decoded.type !== expectedType) {
    throw new Error("Invalid token type");
  }
  return decoded;
};

module.exports = { TOKEN_TYPES, signToken, verifyToken };
