const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  data: {
    songs: [Object],
    authors: [Object],
    albums: [Object]
  }
});

module.exports = mongoose.model("User", userSchema);
