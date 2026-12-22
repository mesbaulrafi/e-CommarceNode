const nodemailer = require("nodemailer");

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false,
  auth: {
    user: process.env.NODEMAILER_EMAIL,
    pass: process.env.NODEMAILER_PASS,
  },
});

const getEmailFrom = () => process.env.EMAIL_FROM || process.env.NODEMAILER_EMAIL;
const getFrontendUrl = () =>
  (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

async function verificationEmail(email, token) {
  try {
    const info = await transporter.sendMail({
      from: getEmailFrom(),
      to: email,
      subject: "Please Verify Your Email",
      html: `<b>Verify Your Email <a href="${getFrontendUrl()}/verify/${token}">Click here</a></b>`,
    });

    console.log("Message sent: %s", info.messageId);

    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}

async function forgotPasswordEmail(email, token) {
  try {
    const info = await transporter.sendMail({
      from: getEmailFrom(),
      to: email,
      subject: "Reset Password",
      html: `<b>For resetting password <a href="${getFrontendUrl()}/resetpassword/${token}">Click here</a></b>`,
    });

    console.log("Message sent: %s", info.messageId);

    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
}

module.exports = { verificationEmail, forgotPasswordEmail };
