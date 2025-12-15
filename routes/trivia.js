const express = require('express');
const router = express.Router();
const analyzer = require('../model/analyzer');
const db = require('../model/userAccount')();

module.exports = router;

router.get('/allTrivia', async (req, res) => {

    try {
        if (!req.user || !req.user.data) {
            return res.status(401).json({ message: "Not authenticated or no data available." });
        }

        const songs = await db.getSongsByDataID(req.user.data);

        if (!songs) return res.status(404).json({ message: "Song data not found." });

        const peakDays = analyzer.peakWeekDay(songs);

        const playedOnce = analyzer.getFiveOneReproduction(songs);
        let twoRandoms = analyzer.getTwoRandoms(songs);
        const playedOnceObj = { playedOnce, twoRandoms }

        const oldestSong = analyzer.getOldestStreamedSong(songs)
        twoRandoms = analyzer.getTwoRandoms(songs);
        const oldestSongObj = { oldestSong, twoRandoms };

        const highestMsDay = analyzer.highestMsDay(songs);


        const random = analyzer.getRandom(songs);
        const topFiveShuffle = analyzer.getTopFiveShuffle(songs);
        const topFiveShuffleObj = { topFiveShuffle, random }

        const mostSkipped = analyzer.getTopFiveSkipped(songs);

        const trivia = { peakDays, playedOnceObj, oldestSongObj, highestMsDay, topFiveShuffleObj, mostSkipped }

        res.json(trivia);



    } catch (err) {
        console.error("Error fetching most listened day:", err);
        res.status(500).json({ message: "Internal server error." });
    }

})