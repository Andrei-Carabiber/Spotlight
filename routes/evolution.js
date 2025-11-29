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

router.get('/graphData', async (req, res) => {
    try {
        if (!req.user || !req.user.data) {
            return res.status(401).json({ message: "Not authenticated or no data available." });
        }
        const data = await Data.findById(req.user.data);

        const songs = data.songs;
        //console.log("before: ",songs)
        let topGenres = analyzer.genreCount(songs).slice(0, 4).map(g => g.genre);
        let years = analyzer.yearArray(songs);
        let genresYears = [];
        for (let index = 0; index < years.length; index++) {
            const year = years[index];
            let yearNumber = Number(year) * 10000000000;
            let nextYear = yearNumber + 10000000000;
            genresYears.push(analyzer.genreCount(analyzer.songsFilters(JSON.parse(JSON.stringify(songs)), yearNumber, nextYear)));
        }
        let topGenresYearList = [];
        topGenres.forEach(g => {
            let temp = [];
            genresYears.forEach(y => {
                const index = y.findIndex(i => i.genre == g);
                if(index == -1) {
                    temp.push(0);
                }
                else{
                temp.push(y[index].count);
                }
            })
            topGenresYearList.push(temp);
        })

        res.json({ topGenresYearList, years, topGenres });

    } catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});