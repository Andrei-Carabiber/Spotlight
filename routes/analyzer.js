const express = require('express');
const multer = require("multer");
const router = express.Router();
const analyzer = require("../model/analyzer");
const upload = multer({ storage: multer.memoryStorage() });
const Data = require("../model/dataSchema");

router.get("/", async (req, res) => {

    let data = await Data.findById(req.user.data);

    res.format({
        'text/html': () => res.render('analyzer', { user: req.user, data: data }),
        'default': () => res.status(406).send('Not Acceptable')
    });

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
        await updateData(10, "Loaded zip file. Analyzing...");

        const topSongs = analyzer.mostStreamedSongs(data);
        await updateData(25, "Analyzed top songs.");

        const topAlbums = analyzer.mostStreamedAlbums(data);
        await updateData(40, "Analyzed top albums.");

        const topAuthors = analyzer.mostStreamedAuthors(data);
        await updateData(55, "Analyzed top artists.");

        const totalHoursListened = analyzer.totalHoursListened(data);
        await updateData(60, "Analyzed total listening time.");

        const songDetails = topSongs.map(name => analyzer.songDetail(name, data));
        await updateData(70, "Analyzed song details.");

        const albumDetails = topAlbums.map(name => analyzer.albumDetail(name, data));
        await updateData(80, "Analyzed album details.");

        const authorDetails = topAuthors.map(name => analyzer.authorDetail(name, data));
        await updateData(90, "Analyzed author details. Finishing up...");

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
