const { Worker } = require('bullmq');
const os = require('os');
const mongoose = require('mongoose');
require('dotenv').config(); // Ensure environment variables are loaded

const analyzer = require("./model/analyzer");
const Data = require("./model/dataSchema");
const { getSpotifyToken } = require('./modules/spotify-token');

// --- Database Connection ---
// The worker is a separate process and needs its own database connection.
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Worker connected to MongoDB...'))
    .catch(err => console.error('Worker MongoDB connection error:', err));

// --- Configure Analyzer for the Worker Process ---
// This is the crucial step. We configure the analyzer instance
// that this worker process will use.
analyzer.setTokenProvider(getSpotifyToken);
console.log('Worker analyzer configured with Spotify token provider.');

// --- The Analysis Logic (Moved from routes/analyzer.js) ---
// This is the core CPU-intensive function.
async function runAnalysis(dataId, zipBuffer, fileName) {
    const updateData = async (percent, message, finished = false) => {
        await Data.findByIdAndUpdate(dataId, {
            'processed.percent': percent,
            'processed.message': message,
            'processed.finished': finished,
        });
    };

    try {
        await updateData(5, "Reading zip file...");
        const data = await analyzer.getData(zipBuffer);
        await updateData(15, "Loaded zip file. Analyzing...");

        let topSongs = analyzer.mostStreamedSongs(data);
        await updateData(30, "Analyzed top songs.");

        await analyzer.getGenres(topSongs);
        await updateData(50, "Analyzed author genres.");

        topSongs = await analyzer.setSongsGenres(topSongs);
        await updateData(60, "Added genre to each song");

        const albumDetails = analyzer.reanalyzeAlbum(topSongs);
        await updateData(70, "Analyzed album details.");

        const authorDetails = analyzer.reanalyzeAuthor(topSongs);
        await updateData(80, "Analyzed author details.");

        const totalHoursListened = analyzer.totalHoursListened(authorDetails);
        await updateData(90, "Analyzed total listening time. Finishing up...");

        // Final update to mark as complete
        await Data.findByIdAndUpdate(dataId, {
            processed: {
                finished: true,
                percent: 100,
                message: 'Done'
            },
            dataName: fileName,
            last_processed: new Date(),
            songs: topSongs,
            albums: albumDetails,
            authors: authorDetails,
            totalHours: totalHoursListened,
        });
    } catch (err) {
        console.error("Background analysis error:", err);
        await updateData(100, `Error during analysis: ${err.message}`, true);
    }
}


// --- The BullMQ Worker ---
const concurrency = os.cpus().length > 2 ? os.cpus().length - 1 : os.cpus().length;
console.log(`Starting worker with concurrency: ${concurrency}`);

const worker = new Worker('analysisQueue', async (job) => {
    const { dataId, zipBuffer, fileName } = job.data;
    console.log(`Processing job ${job.id} for user data ${dataId}`);

    const buffer = Buffer.from(zipBuffer.data);

    await runAnalysis(dataId, buffer, fileName);

    console.log(`Finished processing job ${job.id}`);
}, {
    connection: {
        host: 'localhost',
        port: 6379,
    },
    concurrency: concurrency,
    removeOnComplete: { count: 5 },
    removeOnFail: { count: 10 },
});

worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed with error: ${err.message}`);
});

console.log('Worker listening for analysis jobs...');
