const express = require('express');
const router = express.Router();
const analyzer = require("../model/analyzer")
const Data = require('../model/dataSchema')

module.exports = router;

router.post('/genre', async (req, res) => {
    try {
        let startDate = req.body.startDate;
        let endDate = req.body.endDate;

        if (!req.user || !req.user.data) {
            return res.status(401).json({ message: "Not authenticated or no data available." });
        }

        //Filter songs by date
        const data = await Data.findById(req.user.data);

        const songs = data ? data.songs : [];
        let genres = await analyzer.getSongsGenresCount(songs);

        res.json(genres);

    } catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});