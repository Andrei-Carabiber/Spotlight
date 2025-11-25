const express = require('express');
const multer = require("multer");
const router = express.Router();
const analyzer = require("../model/analyzer");
const upload = multer({ storage: multer.memoryStorage() });
const Data = require("../model/dataSchema");

const db = require("../model/userAccount")();

router.get("/", async (req, res) => {

    let data = await Data.findById(req.user.data);

    res.format({
                'text/html': () => res.render('analyzer', { user: req.user, data: data }),
                'default': () => res.status(406).send('Not Acceptable')
            });

})


router.post('/', upload.single("spotifyData"), async (req, res) => {

    function updateData(done, percentage, message) {
        try {
            Data.findByIdAndUpdate(
            req.user.data,
            {
                processed: { 
                    finished: done, 
                    percent: percentage, 
                    message: message },
            },
            { new: true }
        )
        } catch (error) {
            console.log(error);
            res.status(500).send("Error updating database on loading screen.")
        }
        };

    
    try {
        if (!req.user) return res.status(401).send("You must be logged in.");
        if (!req.file) return res.status(400).send("No file uploaded.");

        const zipBuffer = req.file.buffer;
        const data = await analyzer.getData(zipBuffer);
        const fileName = req.file.originalname;

        updateData(false, 10, "Loaded zip file. Analyzing...")


        const topSongs = analyzer.mostStreamedSongs(data);
        updateData(false, 25, "Analyzed top songs.")
        const topAlbums = analyzer.mostStreamedAlbums(data);
        updateData(false, 40, "Analyzed top albums.")
        const topAuthors = analyzer.mostStreamedAuthors(data);
        updateData(false, 55, "Analyzed top artists.")
        const totalHoursListened = analyzer.totalHoursListened(data);
        updateData(false, 60, "Analyzed total listening time.")



        //TODO: Add these funcs
        //const totalSkipsCount = analyzer.totalSkips(data);
        //others

        const songDetails = topSongs.map(name => analyzer.songDetail(name, data));
        updateData(false, 70, "Analyzed song details.")
        const albumDetails = topAlbums.map(name => analyzer.albumDetail(name, data));
        updateData(false, 80, "Analyzed album details.")
        const authorDetails = topAuthors.map(name => analyzer.authorDetail(name, data));
        updateData(false, 90, "Analyzed author details. Finishing up...")


        //Update data object
        Data.findByIdAndUpdate(
            req.user.data, //The id of the user's data obj
            {
                processed: { finished: true, percent: 100, message: 'Done' },
                dataName: fileName,
                last_processed: new Date(),
                songs: songDetails,
                albums: albumDetails,
                authors: authorDetails,
                totalHours: totalHoursListened,
                //TODO: Add these
                //totalSkips: totalSkipsCount,
                //others
            },
            { new: true }
        ).then((updatedData) => {

            res.format({
                'text/html': () => res.render('analyzer', { user: req.user, data: updatedData }),
                'default': () => res.status(406).send('Not Acceptable')
            });
        }).catch((err) => {
            console.error("Error updating user data:", err);
            res.status(500).send("Error updating user data.");
        });

    } catch (err) {
        console.error("Analyze error:", err);
        res.status(500).send("Error analyzing your Spotify data.");
    }
});

module.exports = router;
