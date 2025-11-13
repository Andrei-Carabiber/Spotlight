const mongoose = require("mongoose");

const statsSchema = new mongoose.Schema({
    songs: [Object],
    authors: [Object],
    albums: [Object]
  });

module.exports = mongoose.model("User", statsSchema);