const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    songsdata: [Object],
    authorsdata: [Object],
    albumsdata: [Object]
  });

module.exports = mongoose.model("User", userSchema);
