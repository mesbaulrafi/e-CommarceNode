const mongoose = require("mongoose");

const mongoDBConfig = async () => {
  await mongoose.connect(process.env.MONGODB_URL);
  console.log("mongoDB connected");
};

module.exports = mongoDBConfig;
