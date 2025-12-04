const express = require('express');
const multer = require("multer");
const router = express.Router();
const { Queue } = require('bullmq'); // Import Queue from bullmq
const analyzer = require("../model/analyzer");
const upload = multer({ storage: multer.memoryStorage() });
const Data = require("../model/dataSchema");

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

        // 2. Add the analysis task to the BullMQ queue
        // The actual analysis will be processed by a separate worker.
        await analysisQueue.add('analyzeSpotifyData', {
            dataId: req.user.data,
            zipBuffer: req.file.buffer, // BullMQ can handle Buffers
            fileName: req.file.originalname,
        }, {
            // Optional: Add job options like attempts, backoff, etc.
            // For now, we'll keep it simple.
        });
        console.log(`Analysis job for user ${req.user.id} added to queue.`);

    } catch (err) {
        console.error("Analyze error:", err);
        // If the initial render fails, send an error status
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
