const express = require('express');
const multer = require("multer");
const router = express.Router();
const analyzer = require("../model/analyzer");
const upload = multer({ storage: multer.memoryStorage() });
const Data = require("../model/dataSchema");
const Genre = require("../model/genreSchema")

router.get("/", async (req, res) => {

    try {
        // Fetch only the data needed for rendering. The genre stats are now pre-calculated.
        const data = await Data.findById(req.user.data);


        res.format({
            'text/html': () => res.render('analyzer', { user: req.user, data: data }),
            'default': () => res.status(406).send('Not Acceptable')
        });

    } catch (err) {
        console.error("Error loading analyzer:", err);
        res.redirect("/") //Send to upload file if no data found
    }


})

async function runAnalysis(dataId, zipBuffer, fileName) {
    const updateData = async (percent, message, finished = false) => {
        //console.log(`Updating database: ${percent}% - ${message}`);
        await Data.findByIdAndUpdate(dataId, {
            'processed.percent': percent,
            'processed.message': message,
            'processed.finished': finished,
        });
        //console.log("Updated database");
    };

    try {
        await updateData(5, "Reading zip file...");
        const data = await analyzer.getData(zipBuffer);
        await updateData(15, "Loaded zip file. Analyzing...");

        const topSongs = analyzer.mostStreamedSongs(data);
        await updateData(30, "Analyzed top songs.");

        let songDetails = topSongs.map(name => analyzer.songDetail(name, data));
        await updateData(40, "Analyzed song details.");

        await analyzer.getGenres(songDetails);
        await updateData(50, "Analyzed author genres.");

        //Add genre to each song.
        songDetails = await analyzer.setSongsGenres(songDetails);
        await updateData(60, "Added genre to each song");

        const albumDetails = analyzer.reanalyzeAlbum(songDetails);
        await updateData(70, "Analyzed album details.");

        const authorDetails = analyzer.reanalyzeAuthor(songDetails);
        await updateData(80, "Analyzed author details.");

        const totalHoursListened = analyzer.totalHoursListened(authorDetails);
        await updateData(90, "Analyzed total listening time. Finishing up...");

        


        // Final update to mark as complete
        await Data.findByIdAndUpdate(dataId,
            {
                processed: {
                    finished: true,
                    percent: 100,
                    message: 'Done'
                },
                dataName: fileName,
                last_processed: new Date(),
                songs: songDetails,
                albums: albumDetails,
                authors: authorDetails,
                totalHours: totalHoursListened,
            });
    } catch (err) {
        console.error("Background analysis error:", err);
        await updateData(100, `Error during analysis: ${err.message}`, true);
    }
}

router.post('/', upload.single("spotifyData"), async (req, res) => {
    try {
        if (!req.user) return res.status(401).send("You must be logged in.");
        if (!req.file) return res.status(400).send("No file uploaded.");

        const updateData = async (percent, message) => {
            await Data.findByIdAndUpdate(req.user.data, {
                'processed.percent': percent,
                'processed.message': message,
                'processed.finished': false,
            });
        };

        // 1. Update status and send response to the user immediately
        await updateData(0, "Starting analysis...");
        res.render('loading');

        // 2. Start the long-running analysis without awaiting it.
        // This frees up the event loop to handle other requests.
        runAnalysis(req.user.data, req.file.buffer, req.file.originalname);

    } catch (err) {
        console.error("Analyze error:", err);
        // If the initial render fails, send an error status
        if (!res.headersSent) {
            res.status(500).send("Error starting analysis.");
        }
    }
});

module.exports = router;
