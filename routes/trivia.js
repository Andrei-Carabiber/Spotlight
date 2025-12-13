const express = require('express');
const router = express.Router();
const analyzer = require('../model/analyzer');
const Data = require('../model/dataSchema');

module.exports = router;

router.get('/allTrivia', async (req, res) => {

    try {
        if (!req.user || !req.user.data) {
            return res.status(401).json({ message: "Not authenticated or no data available." });
        }

        const data = await Data.findById(req.user.data).select('songs').lean();

        if (!data || !data.songs) return res.status(404).json({ message: "Song data not found." });

        const peakDays = analyzer.peakWeekDay(data.songs);

        const playedOnce = analyzer.getFiveOneReproduction(data.songs);
        let twoRandoms = analyzer.getTwoRandoms(data.songs);
        const playedOnceObj = {playedOnce, twoRandoms}

        const oldestSong = analyzer.getOldestStreamedSong(data.songs)
        twoRandoms = analyzer.getTwoRandoms(data.songs);
        const oldestSongObj = {oldestSong, twoRandoms};

        const highestMsDay = analyzer.highestMsDay(data.songs);

        
        const random = analyzer.getRandom(data.songs);
        const topFiveShuffle = analyzer.getTopFiveShuffle(data.songs);
        const topFiveShuffleObj = {topFiveShuffle, random}

        const mostSkipped = analyzer.getTopFiveSkipped(data.songs);

        const trivia = {peakDays, playedOnceObj, oldestSongObj, highestMsDay, topFiveShuffleObj, mostSkipped}

        res.json(trivia);



    } catch (err) {
        console.error("Error fetching most listened day:", err);
        res.status(500).json({ message: "Internal server error." });
    }

})