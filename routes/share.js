const express = require("express");
const router = express.Router();
const User = require("../model/userSchema");
const Data = require("../model/dataSchema");
const multer = require("multer");
const analyzer = require("../model/analyzer");

const storage = multer.memoryStorage();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 } // 4MB
});


router.get("/", async (req, res) => {

    try {

        const data = await Data.findById(req.user.data);

        const songs = data ? data.songs : [];

        const offsetHours = -new Date().getTimezoneOffset() / 60;
        const timezone = offsetHours * 10000;

        const hour = analyzer.hourCount(songs, timezone).sort((a,b) => b.count - a.count)[0].time;
        const streak = analyzer.longestStreak(songs);
        const countryObj = analyzer.countriesCount(songs).sort((a,b) => b.count - a.count)[0];
        const country = {country: analyzer.countryMap(countryObj.country), count: countryObj.count}

        const years = analyzer.yearArray(songs)
        const sliced = years.slice(years.length - 5, years.length);
        const topGenres = sliced.map(a => {
            const year = Number(a);
        
            const filtered = analyzer.songsFilters2(
                songs,
                year * 10000000000,
                year * 10000000000 + 10000000000
            );
        
            const totalPlays = filtered.reduce((sum, s) => sum + s.count, 0);
        
            const topGenre = analyzer.genreCount(filtered)[0];
        
            return {
                ...topGenre,
                percentage: totalPlays > 0
                    ? Number(((topGenre.count / totalPlays) * 100).toFixed(1))
                    : 0
            };
        });
        console.log(topGenres);        


        res.format({
            'text/html': () => res.render('share/share1', { user: req.user, data: data, hour: hour, streak: streak, country: country, topGenres: topGenres, years: sliced}),
            'default': () => res.status(404).send('Not existing')
        });

    } catch (err) {
        console.error("Error loading analyzer:", err);
    }

});



module.exports = router;
