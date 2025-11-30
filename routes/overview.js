const express = require('express');
const router = express.Router();

module.exports = router;

const analyzer = require("../model/analyzer");

const db = require("../model/userAccount")();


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


router.post('/deleteElements', (req, res) => {
    try {
        const { allSongs, albums, authors, songs } = req.body.itemsToDelete;

        const songNames = new Set(songs.map(s => s.name));
        const artistNames = new Set(artists.map(a => a.name));
        const albumNames = new Set(albums.map(al => al.name));

        const newSongs = allSongs.filter(song => {
            return !(songs.has(song.name) || authors.has(song.author) || albums.has(song.album))
        })

        const newAlbums = analyzer.reanalyzeAlbum(remaining_songs);
        const newAuthors = analyzer.reanalyzeAuthor(remaining_songs);
        const newTotalHours = analyzer.totalHoursListened(newAuthors)

        res.json({ albums: newAlbums, authors: newAuthors, songs: newSongs, totalHours: newTotalHours })
    } catch (err) {
        console.log("error while deleting elements:", err)
        res.status(500).end()
    }
})
