const mongoose = require("mongoose");

const MessageSchema =
  new mongoose.Schema({
    author: String,
    target: String,
    message: String,
    time: String,
    private: Boolean,
  });

module.exports =
  mongoose.model(
    "Message",
    MessageSchema
  );