const mongoose = require('mongoose');

const globalStatsSchema = new mongoose.Schema({
    // Use a unique, constant identifier to ensure we only ever have one stats document.
    latest: {
        type: Boolean,
        default: true,
    },
    totalUsers: {
        type: Number,
        default: 0,
    },
    newSignups: {
        type: Number,
        default: 0,
    },

    //Array of 2 elements: [name, value]
    mostPopularGenre: {
        type: Array,
        default: ['Unknown', 0],
    },
    mostPopularSong: {
        type: Array,
        default: ['Unknown', 0],
    },
    mostPopularArtist: {
        type: Array,
        default: ['Unknown', 0],
    },

    
    averageListeningTime: {
        type: Number,
        default: 0, // in hours
    },
}, { timestamps: true });

module.exports = mongoose.model('GlobalStats', globalStatsSchema);