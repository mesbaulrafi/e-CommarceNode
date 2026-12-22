const { signToken, TOKEN_TYPES } = require("./token");

// Sign a 7-day email verification token for a user.
const generateVerificationToken = (user) => {
  return signToken(
    {
      _id: user._id,
      email: user.email,
      role: user.role,
    },
    TOKEN_TYPES.VERIFY,
    "7d",
  );
};

module.exports = { generateVerificationToken };
