const mongoose = require("mongoose");

const genreSchema = new mongoose.Schema({
    dictionary:{
        songGenre: {type: [songGenreSchema]}
    }
})

const songGenreSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
    },
    genre: {
        type: String,
        required: true,
    },
})

module.exports = mongoose.model("Genre", genreSchema);
