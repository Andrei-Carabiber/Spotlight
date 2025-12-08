const express = require('express');
const router = express.Router();
const analyzer = require("../model/analyzer")
const Data = require('../model/dataSchema')

module.exports = router;

router.get('/graphData', async (req, res) => {
    try {
        if (!req.user || !req.user.data) {
            return res.status(401).json({ message: "Not authenticated or no data available." });
        }
        const data = await Data.findById(req.user.data);

        const songs = data ? data.songs : [];

        const offsetHours = -new Date().getTimezoneOffset() / 60;
        const timezone = offsetHours * 10000;

        const listeningHours = analyzer.hourCount(songs, timezone);

        //Array of objects that are like YEAR : totalHours,
        let years = analyzer.yearArray(songs);
        let hoursListenedPerYear = [];
        for (let index = 0; index < years.length; index++) {
            const year = years[index];
            let yearNumber = Number(year) * 10000000000;
            let nextYear = yearNumber + 10000000000;
            hoursListenedPerYear.push({ [year]: analyzer.totalHoursListened(analyzer.songsFilters(JSON.parse(JSON.stringify(songs)), yearNumber, nextYear)) });
        }

        const seasonalTrends = {
            ...analyzer.peakMonthSeason(songs),
            longestStreak: analyzer.longestStreak(songs),
            averagePerWeek: analyzer.averageListensPerWeek(songs),
            newSongsPerWeek: analyzer.averageNewSongsPerWeek(songs),
            repeatRate: analyzer.calculateRepeatRate(songs)
        };

        res.json({ listeningHours, hoursListenedPerYear, seasonalTrends })

    }
    catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});