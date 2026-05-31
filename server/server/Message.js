require("dotenv").config();

const mongoose =
  require("mongoose");

const Message =
  require("./models/Message");
  const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  author: String,
  target: String,
  message: String,
  time: String,
  private: Boolean
});

module.exports =
  mongoose.model(
    "Message",
    messageSchema
  );