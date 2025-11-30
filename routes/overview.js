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
