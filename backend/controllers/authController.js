const User = require("../models/userSchema");
const bcrypt = require("bcrypt");
const {
  verificationEmail,
  forgotPasswordEmail,
} = require("../utils/emailSender");
const { generateVerificationToken } = require("../utils/verificationToken");
const {
  signToken,
  verifyToken,
  TOKEN_TYPES,
} = require("../utils/token");

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

let registrationController = async (req, res) => {
  let { fullName, email, password, confirmPassword, terms } = req.body;

  let existingUser = await User.findOne({ email: email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Email already exist",
    });
  }

  if (!fullName || !email || !password || !confirmPassword || !terms) {
    return res.status(400).json({
      success: false,
      message: "Please fill the all fields",
    });
  }

  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email",
    });
  }

  if (!passwordRegex.test(password)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid password",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Password not match",
    });
  }

  const hash = bcrypt.hashSync(password, 10);

  const user = new User({
    fullName: fullName,
    email: email,
    password: hash,
    terms: terms,
  });

  await user.save();

  let verificationToken = generateVerificationToken(user);

  verificationEmail(email, verificationToken);

  return res.status(201).json({
    success: true,
    message: "Registration Done",
  });
};

let loginController = async (req, res) => {
  let { email, password } = req.body;

  let existingUser = await User.findOne({ email: email }).select("+password");

  if (!existingUser) {
    return res.status(400).json({
      success: false,
      message: "Invalid Credential",
    });
  }

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Please fill the all fields",
    });
  }

  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email",
    });
  }

  let passCompare = await bcrypt.compare(password, existingUser.password);

  if (passCompare) {
    let accessToken = signToken(
      {
        _id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
      },
      TOKEN_TYPES.ACCESS,
      "30d",
    );

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      data: {
        _id: existingUser._id,
        fullName: existingUser.fullName,
        email: existingUser.email,
        role: existingUser.role,
      },
      accessToken: accessToken,
    });
  } else {
    return res.status(400).json({
      success: false,
      message: "Invalid Credential",
    });
  }
};

let verifyEmailController = async (req, res) => {
  let { token } = req.params;

  let decoded;
  try {
    decoded = verifyToken(token, TOKEN_TYPES.VERIFY);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired verification token",
    });
  }

  await User.findByIdAndUpdate({ _id: decoded._id }, { isVerified: true });

  return res.status(200).json({
    success: true,
    message: "Email Verified",
  });
};

let forgotPassword = async (req, res) => {
  let { email } = req.body;

  let existingUser = await User.findOne({ email: email });

  if (!existingUser) {
    return res.status(400).json({
      success: false,
      message: "User not found",
    });
  }

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Please fill the all fields",
    });
  }

  let resetPasswordToken = signToken(
    {
      _id: existingUser._id,
      email: existingUser.email,
    },
    TOKEN_TYPES.RESET,
    "3m",
  );

  forgotPasswordEmail(email, resetPasswordToken);

  return res.status(200).json({
    success: true,
    message: "Please check your email for resetting password",
  });
};

let resetPassword = async (req, res) => {
  let { token } = req.params;
  let { newPassword, confirmPassword } = req.body;

  let decoded;
  try {
    decoded = verifyToken(token, TOKEN_TYPES.RESET);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired reset token",
    });
  }

  if (decoded) {
    if (newPassword == confirmPassword) {
      const hash = bcrypt.hashSync(newPassword, 10);

      await User.findByIdAndUpdate({ _id: decoded._id }, { password: hash });
    } else {
      return res.status(400).json({
        success: false,
        message: "Password not match",
      });
    }
  }

  return res.status(200).json({
    success: true,
    message: "Password update done",
  });
};

let resendVerificationEmail = async (req, res) => {
  let { email } = req.params;

  let existingUser = await User.findOne({ email: email });

  if (!existingUser) {
    return res.status(400).json({
      success: false,
      message: "Email not found",
    });
  }

  let verificationToken = generateVerificationToken(existingUser);

  verificationEmail(email, verificationToken);

  return res.status(200).json({
    success: true,
    message: "Check your email",
  });
};

module.exports = {
  registrationController,
  loginController,
  verifyEmailController,
  forgotPassword,
  resetPassword,
  resendVerificationEmail,
};
