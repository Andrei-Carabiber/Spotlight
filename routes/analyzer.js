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

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                data: {
                    songs: songDetails,
                    albums: albumDetails,
                    authors: authorDetails,
                    hours: totalHoursListened
                },
            },
            { new: true }
        );

        // Re-login the user to update the session with the new data
        req.login(updatedUser, (err) => {
            if (err) {
                console.error("Error updating session:", err);
                return res.status(500).send("Error updating your session.");
            }
            res.format({
                'text/html': () => res.render('analyzer', { user: updatedUser }),
                'default': () => res.status(406).send('Not Acceptable')
            });
        });
    } catch (err) {
        console.error("Analyze error:", err);
        res.status(500).send("Error analyzing your Spotify data.");
    }
});

module.exports = router;
