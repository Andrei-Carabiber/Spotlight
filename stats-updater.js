const { Queue, Worker } = require('bullmq');
const mongoose = require('mongoose');
require('dotenv').config();

const Users = require('./model/userSchema');
const Data = require('./model/dataSchema');
const GlobalStats = require('./model/globalStatsSchema');

const REDIS_CONNECTION = {
    host: 'localhost',
    port: 6379,
};

const STATS_QUEUE_NAME = 'statsUpdateQueue';

// 1. Schedule the repeatable job
const statsQueue = new Queue(STATS_QUEUE_NAME, { connection: REDIS_CONNECTION });

async function scheduleDailyStatsUpdate() {
    await statsQueue.add('update-global-stats', {}, {
        repeat: {
            // Run every day at midnight UTC
            pattern: '0 0 * * *',
            immediately: true, // Run the job once immediately on startup
        },
        jobId: 'daily-stats-update', // Use a fixed ID to prevent duplicates
    });
    console.log('Daily statistics update job has been scheduled.');
}

// 2. The data processing
const statsWorker = new Worker(STATS_QUEUE_NAME, async (job) => {
    console.log(`Processing job: ${job.name} (${job.id})`);

    // Connect to DB if not already connected
    if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGODB_URI);
    }

    // 1. Fetch all completed analysis documents from the database
    console.log('Fetching all completed analyses...');
    const allAnalyses = await Data.find({ 'processed.finished': true }).lean();
    const allUsers = await Users.find({}).lean();
    console.log(`Found ${allAnalyses.length} analyses to process.`);

    if (allAnalyses.length === 0) {
        console.log('No data to process. Skipping stats update.');
        return;
    }

    // 2. Calculate stats using JavaScript
    const totalUsers = allAnalyses.length;
    let totalHours = 0;
    const artistMsPlayed = new Map();
    const songMsPlayed = new Map();
    const genreTimePlayed = new Map();

    for (const analysis of allAnalyses) {
        totalHours += analysis.totalHours || 0;

        analysis.authors.forEach(author => {
            const currentMs = artistMsPlayed.get(author.name) || 0;
            artistMsPlayed.set(author.name, currentMs + (author.msPlayed || 0));
        });

        analysis.songs.forEach(song => {
            const currentMs = songMsPlayed.get(song.name) || 0;
            songMsPlayed.set(song.name, currentMs + (song.msPlayed || 0));

            if (song.genre && song.genre !== 'unknown' && song.genre !== 'undefined') {
                const currentGenreTime = genreTimePlayed.get(song.genre) || 0;
                genreTimePlayed.set(song.genre, currentGenreTime + (song.msPlayed));
            }
        });
    }

    //transition from ms to hours
    const MS_IN_HOUR = 3600000;

    // Find the most popular items
    const topArtistEntry = [...artistMsPlayed.entries()].reduce((a, b) => b[1] > a[1] ? b : a, ['', 0]);
    const topSongEntry = [...songMsPlayed.entries()].reduce((a, b) => b[1] > a[1] ? b : a, ['', 0]);
    const topGenreEntry = [...genreTimePlayed.entries()].reduce((a, b) => b[1] > a[1] ? b : a, ['', 0]);

    // Format the data as [name, value_in_hours] for artist and song
    const mostPopularArtist = [
        topArtistEntry[0],
        parseFloat((topArtistEntry[1] / MS_IN_HOUR).toFixed(2))
    ];
    const mostPopularSong = [
        topSongEntry[0],
        parseFloat((topSongEntry[1] / MS_IN_HOUR).toFixed(2))
    ];

    const mostPopularGenre = [
        topGenreEntry[0],
        parseFloat((topGenreEntry[1] / MS_IN_HOUR).toFixed(2))
    ];

    const averageListeningTime = totalUsers > 0 ? parseFloat((totalHours / totalUsers).toFixed(2)) : 0;

    // Calculate new signups (analyses created in the last 7 days)
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newSignups = allUsers.filter(a => new Date(a.createdAt) > oneWeekAgo).length;

    // --- Create historical snapshot ---

    //Mark last globalStats as not the newest one
    await GlobalStats.updateOne({ latest: true }, { $set: { latest: false } });

    // Save the newest global Stats document, ensuring a fallback for empty arrays
    const newGlobalStats = new GlobalStats({
        latest: true,
        totalUsers: totalUsers,
        newSignups: newSignups,
        mostPopularGenre: mostPopularGenre[0] ? mostPopularGenre : ['Unknown', 0],
        mostPopularSong: mostPopularSong[0] ? mostPopularSong : ['Unknown', 0],
        mostPopularArtist: mostPopularArtist[0] ? mostPopularArtist : ['Unknown', 0],
        averageListeningTime: averageListeningTime,
    });

    await newGlobalStats.save();

    console.log('Global statistics have been updated.');
}, { connection: REDIS_CONNECTION });

statsWorker.on('failed', (job, err) => console.error(`Job ${job.id} failed: ${err.message}`));

// 3. Start the scheduling
// This function should be called once when your application starts.
scheduleDailyStatsUpdate().catch(console.error);

const gracefulShutdown = async () => {
    console.log('Shutting down stats worker...');
    await statsWorker.close();
    await statsQueue.close();
    await mongoose.disconnect();
    console.log('Stats worker has been shut down.');
    process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);