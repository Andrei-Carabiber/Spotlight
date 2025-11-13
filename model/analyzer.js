// Streaming Analyzer Model

const fs = require('fs-extra');
const path = require('path');

// Main factory function — returns a model object with all analysis methods
let analyzer = function (folder = path.resolve("./Spotify Extended Streaming History"), filename = path.resolve("./model/streaming-state.json")) {

    // The "state" stores the last loaded or analyzed data
    let state = {
        _id: 0,
        streams: []    // will hold merged streaming data
    };

    /**
     * Save the current state to a JSON file.
     * (Useful if you want to cache data or persist results)
     */
    function save() {
        try {
            fs.writeJSONSync(filename, state);
        } catch (err) {
            console.error('Could not write to ' + filename, err);
        }
    }

    /**
     * Load previously saved state from file.
     * If the file doesn’t exist, create an empty one.
     */
    function load() {
        try {
            state = fs.readJSONSync(filename);
        } catch (err) {
            if (err.code === 'ENOENT') {
                // File not found → create new blank state
                state = { _id: 0, streams: [] };
                save();
            } else {
                console.error('Could not read ' + filename, err);
            }
        }
    }

    /**
     * Reads and merges all .json files in the given folder.
     * Returns a single combined array of all Spotify listening events.
     */
    function getData() {
        let merged = [];
        try {
            const files = fs.readdirSync(folder); // read all file names
            for (const file of files) {
                if (file.endsWith(".json")) { // only process JSON files
                    const filepath = path.join(folder, file);
                    const data = fs.readJSONSync(filepath);
                    if (Array.isArray(data)) merged.push(...data); // append array content
                }
            }
        } catch (err) {
            console.error("Error reading folder:", err);
        }
        return merged;
    }

    /**
     * Finds the most streamed songs (played for at least 30 seconds).
     * Returns an array of [Song names], sorted by count.
     */ 

    function mostStreamedSongs(data) { // Not tested
        let counts = [];
        data.forEach(e => {
            if(e.ms_played > 29999) {
                const name = e.master_metadata_track_name;
                if(counts.some(v => v.name == name)){
                    const index = counts.findIndex(i => i.name == name)
                    counts[index].count++;
                }
                else counts.push({name: name, count: 1})
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        const sortedNames = counts.map(e => e.name);
        return sortedNames;
    }

    /* function mostStreamedSongs(data) {
        const counts = {};
        data.forEach(e => {
            const name = e.master_metadata_track_name;
            if (name && e.ms_played > 29999) {
                counts[name] = (counts[name] || 0) + 1;
            }
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        return sorted;
    } */

    /**
     * Returns detailed statistics about one specific song.
     * Includes total minutes played, artist, album, skips, and shuffle count.
     */
    function songDetail(name, data) {
        let ms = 0, author = "", album = "", count = 0, skipped = 0, shuffle = 0;

        data.forEach(e => {
            if (e.master_metadata_track_name === name) {
                author = e.master_metadata_album_artist_name;
                album = e.master_metadata_album_album_name;
                ms += e.ms_played;
                count++;
                if (e.skipped) skipped++;
                if (e.shuffle) shuffle++;
            }
        });

        const mins = Math.floor(ms / 1000 / 60);
        return { name, author, album, minsPlayed: mins, count, skipped, shuffle };
    }

    /**
     * Finds the most streamed albums.
     * Each album is counted only if songs were played ≥30 seconds.
     */

    function mostStreamedAlbums(data) { // Not tested
        let counts = [];
        data.forEach(e => {
            if(e.ms_played > 29999) {
                const album = e.master_metadata_album_album_name;
                if(counts.some(v => v.album == album)){
                    const index = counts.findIndex(i => i.album == album)
                    counts[index].count++;
                }
                else counts.push({album: album, count: 1})
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        const sortedAlbums = counts.map(e => e.album);
        return sortedAlbums;
    }

    /* function mostStreamedAlbums(data) {
        const counts = {};
        data.forEach(e => {
            const album = e.master_metadata_album_album_name;
            if (album && e.ms_played > 29999) {
                counts[album] = (counts[album] || 0) + 1;
            }
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    } */

    /**
     * Finds the most streamed artists.
     * Each artist is counted only if songs were played ≥30 seconds.
     */

    function mostStreamedAuthors(data) { // Not tested
        let counts = [];
        data.forEach(e => {
            if(e.ms_played > 29999) {
                const author = e.master_metadata_album_artist_name;
                if(counts.some(v => v.author == author)){
                    const index = counts.findIndex(i => i.author == author)
                    counts[index].count++;
                }
                else counts.push({author: author, count: 1})
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        const sortedAuthors = counts.map(e => e.author);
        return sortedAuthors;
    }

    /* function mostStreamedAuthors(data) {
        const counts = {};
        data.forEach(e => {
            const artist = e.master_metadata_album_artist_name;
            if (artist && e.ms_played > 29999) {
                counts[artist] = (counts[artist] || 0) + 1;
            }
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    } */

    /**
     * Runs the full analysis pipeline:
     *  - Loads and merges Spotify JSON files
     *  - Updates state
     *  - Returns top 5 songs, albums, and artists
     */
    function analyze(amount) {
        const data = getData();
        state.streams = data; // store in memory
        save(); // optional caching

        return {
            topSongs: mostStreamedSongs(data).slice(0, amount),
            topAlbums: mostStreamedAlbums(data).slice(0, amount),
            topAuthors: mostStreamedAuthors(data).slice(0, amount)
        };
    }

    // Initialize state when model is created
    load();

    return {
        analyze,
        getData,
        mostStreamedSongs,
        mostStreamedAlbums,
        mostStreamedAuthors,
        songDetail
    };
};

module.exports = analyzer;