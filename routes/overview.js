const express = require('express');
const router = express.Router();

module.exports = router;

const analyzer = require("../model/analyzer");

const db = require("../model/userAccount")();

const Data = require("../model/dataSchema")


/**
     * get the data object of the user
     * @returns a promise which resolves to the data object
     */
router.get('/', (req, res) => {
    if (!req.user) return res.status(401).send("You must be logged in.");

    db.getUserDataById(req.user._id).then((data) => {
        if (!data) return res.status(404).send("No data found for this user.");

        res.format({
            'application/json': () => {
                res.status(200).json(data);
            },
            'default': () => {
                res.status(406).send('Not Acceptable');
            }
        });
    }).catch((err) => {
        console.error("Error getting user data:", err);
        res.status(500).send("Error getting user data.");
    });
});


router.post('/deleteElements', async (req, res) => {
    try {
        const { alreadyDeleted, albums, authors, songs } = req.body.itemsToDelete;

        let data = await Data.findById(req.user.data, { songs: 1 });

        // Combine newly deleted items with previously deleted items from the client
        const allDeletedSongs = new Set([...alreadyDeleted.songs, ...songs]);
        const allDeletedAlbums = new Set([...alreadyDeleted.albums, ...albums]);
        const allDeletedAuthors = new Set([...alreadyDeleted.authors, ...authors]);

        const newSongs = data.songs.filter(song =>
            !allDeletedSongs.has(song.name) &&
            !allDeletedAuthors.has(song.author) &&
            !allDeletedAlbums.has(song.album)
        );

        const newAlbums = analyzer.reanalyzeAlbum(newSongs);
        const newAuthors = analyzer.reanalyzeAuthor(newSongs);
        const newTotalHours = analyzer.totalHoursListened(newAuthors)

        res.json({ newAlbums, newAuthors, newSongs, newTotalHours })
    } catch (err) {
        console.log("error while deleting elements:", err)
        res.status(500).end()
    }
})

router.post('/filter', async (req, res) => {
    try {
        // Fetch the actual user data document
        const fullData = await db.getUserDataById(req.user._id); // your db function

        if (!fullData || !Array.isArray(fullData.songs)) {
            return res.status(400).json({ error: "User data or songs missing" });
        }

        const range = req.body.option;
        console.log(range);
        const now = new Date();
        let startDate;

        switch (range) {
            case "Last year":
                startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            case "Last 6 months":
                startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
                break;
            case "All time":
            default:
                startDate = new Date(1970, 0, 1);
        }

        const yyyy = startDate.getFullYear();
        const mm = String(startDate.getMonth() + 1).padStart(2, '0');
        const dd = String(startDate.getDate()).padStart(2, '0');
        const dateStart = Number(`${yyyy}${mm}${dd}000000`);

        console.log(dateStart);

        const songs = analyzer.songsFilters(JSON.parse(JSON.stringify(fullData.songs)), dateStart);
        const authors = analyzer.reanalyzeAuthor(songs);
        const albums = analyzer.reanalyzeAlbum(songs);

        const filteredSongs = songs.map(song => ({
            id: song.id,
            name: song.name,
            author: song.author,
            album: song.album,
            msPlayed: song.msPlayed,
            count: song.count,
            skipped: song.skipped,
            shuffle: song.shuffle,
            genre: song.genre
        }));
        
        const filteredAuthors = authors.map(author => ({
            name: author.name,
            msPlayed: author.msPlayed,
            count: author.count,
            skipped: author.skipped,
            shuffle: author.shuffle
        }));
        
        const filteredAlbums = albums.map(album => ({
            name: album.name,
            author: album.author,
            msPlayed: album.msPlayed,
            count: album.count,
            skipped: album.skipped,
            shuffle: album.skipped
        }));

        const totalHours = analyzer.totalHoursListened(filteredAuthors);
        
        res.json({ authors: filteredAuthors, albums: filteredAlbums, songs: filteredSongs, totalHours});

    } catch (err) {
        console.error("Filter route error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});