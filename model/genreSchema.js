const mongoose = require("mongoose");

const genreSchema = new mongoose.Schema({
    artistName: {
        type: String,
        required: true,
        unique: true, // Each artist should only have one entry
    },
    genre: {
        type: String,
        required: true,
    },
});

// Add an index for fast lookups by artist name
genreSchema.index({ artistName: 1 });

module.exports = mongoose.model("Genre", genreSchema);
