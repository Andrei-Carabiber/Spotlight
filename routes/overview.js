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


/**
     * get the array of mostStreamedAuthors
     * @returns a promise which resolves to the data object
     */
router.get('/authors', (req, res) => {

    let mostStreamedAuthors = analyzer.mostStreamedAuthors(req.user.data);

    res.format({
        'application/json': () => {
            res.status(200).json(mostStreamedAuthors);
        },
        'default': () => {
            res.status(406).send('Not Acceptable');
        }
    });
})


/**
     * get the array of mostStreamedSongs
     * @returns a promise which resolves to the data object
     */
router.get('/songs', (req, res) => {
    let mostStreamedSongs = analyzer.mostStreamedSongs(req.user.data);

    res.format({
        'application/json': () => {
            res.status(200).json(mostStreamedSongs);
        },
        'default': () => {
            res.status(406).send('Not Acceptable');
        }
    });

});


/**
     * get the array of mostStreamedAlbums
     * @returns a promise which resolves to the data object
     */
router.get('/albums', (req, res) => {
    let mostStreamedAlbums = analyzer.mostStreamedAlbums(req.user.data);

    res.format({
        'application/json': () => {
            res.status(200).json(mostStreamedAlbums);
        },
        'default': () => {
            res.status(406).send('Not Acceptable');
        }
    });

});

/**
     * get total hours
     * @returns a promise which resolves to the data object
     */
router.get('/hours', (req, res) => {
    const totalHoursListened = req.user.data?.hours || 0; // Default to 0 if undefined

    res.format({
        'application/json': () => {
            res.status(200).json({ hours: totalHoursListened });
        },
        'default': () => {
            res.status(406).send('Not Acceptable');
        }
    });

});

router.post('/filter', async (req, res) => {
    try {
        // Fetch the actual user data document
        const fullData = await db.getUserDataById(req.user._id); // your db function

        if (!fullData || !Array.isArray(fullData.songs)) {
            return res.status(400).json({ error: "User data or songs missing" });
        }

        const range = req.body.option;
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

        const songs = analyzer.songsFilters(fullData.songs, dateStart);
        const authors = analyzer.reanalyzeAuthor(songs);
        const albums = analyzer.reanalyzeAlbum(songs);

        res.json({ authors, albums, songs });
    } catch (err) {
        console.error("Filter route error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});



