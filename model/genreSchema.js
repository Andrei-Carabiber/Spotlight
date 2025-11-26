const mongoose = require("mongoose");

const genreSchema = new mongoose.Schema({
    URI: {
        type: String,
        required: true
      },
     genre: {
        type: String,
        required: true,
      },
})

module.exports = mongoose.model("Genre", genreSchema);
