// Streaming Analyzer Model

const fs = require('fs-extra');
const path = require('path');
const JSZip = require("jszip");

// Main factory function — returns a model object with all analysis methods
let analyzer = function () {

    /**
     * Reads and merges all .json files in the given folder.
     * Returns a single combined array of all Spotify listening events.
     */
    async function getData(zipBuffer) {
        let merged = [];
    
        try {
            const zip = await JSZip.loadAsync(zipBuffer);
    
            // FIX #1 — sort files deterministically
            const files = Object.keys(zip.files).sort();
    
            for (const file of files) {
                if (file.endsWith(".json")) {
                    const content = await zip.files[file].async("string");
                    let data = JSON.parse(content);
    
                    // FIX #2 — sort entries inside each JSON file
                    if (Array.isArray(data)) {
                        data.sort((a, b) => {
                            const t1 = new Date(a.ts || 0);
                            const t2 = new Date(b.ts || 0);
                            return t1 - t2;
                        });
    
                        merged.push(...data);
                    }
                }
            }
    
            // FIX #3 — sort merged array
            merged.sort((a, b) => {
                const t1 = new Date(a.ts || 0);
                const t2 = new Date(b.ts || 0);
                return t1 - t2;
            });
    
        } catch (err) {
            console.error("Error reading zip:", err);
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
     * Includes total minutes played, artist, album, count, skips, and shuffle count.
     */
    function songDetail(name, data) { // Not tested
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
     * Returns detailed statistics about one specific album.
     * Includes total minutes played, artist, count, skips, and shuffle count.
     */
    function albumDetail(name, data) { // Not tested
        let ms = 0, author = "", count = 0, skipped = 0, shuffle = 0;

        data.forEach(e => {
            if (e.master_metadata_album_album_name === name) {
                author = e.master_metadata_album_artist_name;
                ms += e.ms_played;
                count++;
                if (e.skipped) skipped++;
                if (e.shuffle) shuffle++;
            }
        });

        const mins = Math.floor(ms / 1000 / 60);
        return { name, author, minsPlayed: mins, count, skipped, shuffle };
    }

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
     * Returns detailed statistics about one specific author.
     * Includes total minutes played, count, skips, and shuffle count.
     */
    function authorDetail(name, data) { // Not tested 
        let ms = 0, count = 0, skipped = 0, shuffle = 0;

        data.forEach(e => {
            if (e.master_metadata_album_artist_name === name) {
                ms += e.ms_played;
                count++;
                if (e.skipped) skipped++;
                if (e.shuffle) shuffle++;
            }
        });

        const mins = Math.floor(ms / 1000 / 60);
        return { name, minsPlayed: mins, count, skipped, shuffle };
    }

    /**
    * Returns total listening time in hours.
    * Counts EVERY playback event (ms_played of all items).
    */
    function totalHoursListened(data) {
        let totalMs = 0;
        data.forEach(e => {
            totalMs += e.ms_played || 0;
        });
        const hours = totalMs / 1000 / 60 / 60;
        return Math.round(hours);
    }
    

    return {
        getData,
        mostStreamedSongs,
        mostStreamedAlbums,
        mostStreamedAuthors,
        songDetail,
        albumDetail,
        authorDetail,
        totalHoursListened
    };
};

module.exports = analyzer;