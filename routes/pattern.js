const express = require('express');
const router = express.Router();
const analyzer = require("../model/analyzer")
const Data = require('../model/dataSchema')

module.exports = router;

router.get('/graphData', async (req, res) => {
    try{
        if (!req.user || !req.user.data) {
            return res.status(401).json({ message: "Not authenticated or no data available." });
        }
        const data = await Data.findById(req.user.data);

        const songs = data ? data.songs : [];

        const offsetHours = -new Date().getTimezoneOffset() / 60;
        const timezone = offsetHours * 10000;

        const listeningHours = analyzer.hourCount(songs, timezone);

        res.json({ listeningHours })

    }
    catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});