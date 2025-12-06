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
  profilepicture: {
    name: { type: String, default: null },
    data: { type: Buffer, default: null },
    contentType: { type: String, default: null }
  },
  //Processed data
  data: { // This will store the ObjectId of a document in the 'Data' collection
    type: mongoose.Schema.Types.ObjectId,
    ref: "Data", // Tells Mongoose this ID refers to a 'Data' model
    required: false // Or true, depending on if a user must have data upon creation
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
