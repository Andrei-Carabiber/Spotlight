const mongoose = require("mongoose");

const tsStatsSchema = new mongoose.Schema({
    ts: Number,
    skipped: Boolean,
    shuffle: Boolean,
    ms: Number,
    country: String
}, { _id: false });

// Sub-schema for song details
const songDetailSchema = new mongoose.Schema({
    id: String,
    name: String,
    author: String,
    album: String,
    msPlayed: Number,
    count: Number,
    skipped: Number,
    shuffle: Number,
    genre: String,
    tsStats: { type: [tsStatsSchema] }
}, { _id: false }); // No separate _id for subdocuments

// Sub-schema for author details
const authorDetailSchema = new mongoose.Schema({
    name: String,
    msPlayed: Number,
    count: Number,
    skipped: Number,
    shuffle: Number,
}, { _id: false });

// Sub-schema for album details
const albumDetailSchema = new mongoose.Schema({
    name: String,
    author: String,
    msPlayed: Number,
    count: Number,
    skipped: Number,
    shuffle: Number,
}, { _id: false });


// Sub-schema for processing status details
const processingStatusSchema = new mongoose.Schema({
    //True or false depending on if the data is done analyzing
    finished: {
        type: Boolean,
        required: true,
        default: false
    },
    //Percentage of loading done
    percent: {
        type: Number,
        required: true,
        default: 0
    },
    message: {
        type: String,
        required: false
    }
}, { _id: false });

const dataSchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    dataName: {
        type: String,
        required: false
    },
    processed: {
        type: processingStatusSchema,
        required: true, // The processing status object itself is required
    },
    last_processed: {
        type: Date,
        required: false
    },
    songs: { type: [songDetailSchema], required: false },
    authors: { type: [authorDetailSchema], required: false },
    albums: { type: [albumDetailSchema], required: false },
    totalHours: {
        type: Number,
        required: false
    },
    totalSkips: {
        type: Number,
        required: false
    },
    //OTHER
});

module.exports = mongoose.model("Data", dataSchema, "data"); // Explicitly set collection name
