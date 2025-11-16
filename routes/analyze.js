const express = require('express');
const multer = require("multer");
const router = express.Router();
const analyzer = require("../model/analyzer")();
const upload = multer({ storage: multer.memoryStorage() });
const User = require("../model/userScheme");

router.post('/', upload.single("spotifyData"), async (req, res) => {
    try {
        if (!req.user) return res.status(401).send("You must be logged in.");
        if (!req.file) return res.status(400).send("No file uploaded.");

        const zipBuffer = req.file.buffer;
        const data = await analyzer.getData(zipBuffer);

        const topSongs = analyzer.mostStreamedSongs(data);
        const topAlbums = analyzer.mostStreamedAlbums(data);
        const topAuthors = analyzer.mostStreamedAuthors(data);
        const totalHoursListened = analyzer.totalHoursListened(data);

        const songDetails = topSongs.map(name => analyzer.songDetail(name, data));
        const albumDetails = topAlbums.map(name => analyzer.albumDetail(name, data));
        const authorDetails = topAuthors.map(name => analyzer.authorDetail(name, data));

        await User.findByIdAndUpdate(
            req.user._id,
            {
                data: {
                    songs: songDetails,
                    albums: albumDetails,
                    authors: authorDetails
                }
            },
            { new: true }
        );

        res.format({
            'text/html': function () {
                res.render('overview', { user: req.user , hours: totalHoursListened});
            },
            'application/json': function () {
                res.status(200).end();
            },
            'default': function () {
                res.status(406).send('Not Acceptable');
            }
        });        

    } catch (err) {
        console.error("Analyze error:", err);
        res.status(500).send("Error analyzing your Spotify data.");
    }
});

module.exports = router;
