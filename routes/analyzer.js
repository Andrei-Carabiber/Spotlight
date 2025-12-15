const express = require('express');
const multer = require("multer");
const router = express.Router();
const { Queue } = require('bullmq'); // Import Queue from bullmq
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 30 * 1024 * 1024 }, // 50MB max ZIP upload
});
const Data = require("../model/dataSchema");
const AdmZip = require('adm-zip'); // Import AdmZip for ZIP file handling
const db = require('../model/userAccount')()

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

// Initialize BullMQ Queue
// This queue will be used to add analysis jobs.
// Ensure your Redis server is running on the default port 6379.
const analysisQueue = new Queue('analysisQueue', {
    connection: {
        host: 'localhost', // Or your Redis host if it's not local
        port: 6379,
    },
});

router.post('/', (req, res, next) => {
    upload.single("spotifyData")(req, res, function (err) {
        if (err && err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).send("Uploaded ZIP file is too large (max 30MB).");
        }
        next(err);
    });
}, async (req, res) => {
    try {
        //Delete cache
        await db.deleteCache(req.user.data);

        //Continue with analysis
        if (!req.user) return res.status(401).send("You must be logged in.");
        if (!req.file) return res.status(400).send("No file uploaded.");

        // Validate MIME type
        if (req.file.mimetype !== "application/zip" &&
            req.file.mimetype !== "application/x-zip-compressed") {
            return res.status(400).send("Only ZIP files are allowed.");
        }

        let zip;
        try {
            zip = new AdmZip(req.file.buffer);
        } catch (e) {
            return res.status(400).send("Invalid or corrupted ZIP file.");
        }

        const entries = zip.getEntries();
        let totalUncompressedSize = 0;

        for (const entry of entries) {
            // prevents zip bombs where zero-byte entry claims huge size
            if (entry.header.size > 300 * 1024 * 1024) {
                return res.status(400).send("ZIP file contains suspiciously large entries.");
            }
            totalUncompressedSize += entry.header.size;
        }

        // Global anti–ZIP bomb limit
        const MAX_UNCOMPRESSED_SIZE = 300 * 1024 * 1024; // 300MB
        if (totalUncompressedSize > MAX_UNCOMPRESSED_SIZE) {
            return res.status(400).send("ZIP file is too large when decompressed (potential ZIP bomb).");
        }

        // Proceed with processing the ZIP file
        const updateData = async (percent, message) => {
            await Data.findByIdAndUpdate(req.user.data, {
                'processed.percent': percent,
                'processed.message': message,
                'processed.finished': false,
            });
        };

        await updateData(0, "Starting analysis...");
        res.render('loading');

        await analysisQueue.add('analyzeSpotifyData', {
            dataId: req.user.data,
            zipBuffer: req.file.buffer,
            fileName: req.file.originalname,
        });

        console.log(`Analysis job for user ${req.user.id} added to queue.`);
    } catch (err) {
        console.error("Analyze error:", err);
        if (!res.headersSent) {
            res.status(500).send("Error starting analysis.");
        }
    }
});

router.get("/status", async (req, res) => {
    if (!req.user?.data) {
        return res.status(401).json({ message: "Not authenticated or no data available." });
    }

    try {
        //console.log("Trying to fetch data from database")
        const data = await Data.findById(req.user.data, 'processed');
        if (!data) {
            return res.status(404).json({ message: "Data not found." });
        }

        res.status(200).json(data.processed);

    } catch (err) {
        console.error("Error fetching analysis status:", err);
        res.status(500).json({ message: "Internal server error." });
    }
});


module.exports = router;
