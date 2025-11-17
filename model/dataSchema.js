const mongoose = require("mongoose");

const dataSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  //TODO: MODIFY HOW YOU WANT TO STORE DATA
  processedData: {
    type: mongoose.Schema.Types.Mixed,
    required: false,
  },
});

module.exports = mongoose.model("Data", dataSchema);
