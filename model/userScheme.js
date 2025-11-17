const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  //Processed data
  data: {
    songs: [Object],
    authors: [Object],
    albums: [Object],
    hours: Number,
  },
  
});

module.exports = mongoose.model("User", userSchema);
