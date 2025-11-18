// Streaming Analyzer Model

const fs = require('fs-extra');
const path = require('path');
const JSZip = require("jszip");
const { sign } = require('crypto');
const { execFile } = require('child_process');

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

    function mostStreamedSongs(data) {
        let counts = [];
        data.forEach(e => {
            if (e.ms_played > 29999) {
                const name = e.master_metadata_track_name;
                if (counts.some(v => v.name == name)) {
                    const index = counts.findIndex(i => i.name == name)
                    counts[index].count++;
                }
                else counts.push({ name: name, count: 1 })
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        const sortedNames = counts.map(e => e.name);
        return sortedNames;
    }

    /**
     * Returns detailed statistics about one specific song.
     * Includes total minutes played, artist, album, count, skips, and shuffle count.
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

    function mostStreamedAlbums(data) { 
        let counts = [];
        data.forEach(e => {
            if (e.ms_played > 29999) {
                const album = e.master_metadata_album_album_name;
                if (counts.some(v => v.album == album)) {
                    const index = counts.findIndex(i => i.album == album)
                    counts[index].count++;
                }
                else counts.push({ album: album, count: 1 })
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        const sortedAlbums = counts.map(e => e.album);
        return sortedAlbums;
    }

    /**
     * Returns detailed statistics about one specific album.
     * Includes total minutes played, artist, count, skips, and shuffle count.
     */
    function albumDetail(name, data) {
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

    function mostStreamedAuthors(data) { 
        let counts = [];
        data.forEach(e => {
            if (e.ms_played > 29999) {
                const author = e.master_metadata_album_artist_name;
                if (counts.some(v => v.author == author)) {
                    const index = counts.findIndex(i => i.author == author)
                    counts[index].count++;
                }
                else counts.push({ author: author, count: 1 })
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        const sortedAuthors = counts.map(e => e.author);
        return sortedAuthors;
    }

    /**
     * Returns detailed statistics about one specific author.
     * Includes total minutes played, count, skips, and shuffle count.
     */
    function authorDetail(name, data) { 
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

    function genreDetails(songs) {
        let genres = {
            rap: 0,
            hip_hop: 0,
            classic: 0,
            metal: 0,
            country: 0,
            other: 0
        }
        songs.map(s => {
            if(s.genre in genres) {
                genres[s.genre] += s.count;
                
            }
            else genres["other"] += s.count;
        })
        return genres;
    }

    /**
     * Takes an array of song objects (from user data)
     * Returns a sorted array of detailed albums
     * Uses a song list 
     */
    function reanalizeAlbum(songs) {
        let albums = [];
        songs.map(s => {
            if(!albums.some(x => x.name == s.album)) {
                albums.push({name: s.album, author: "", minsPlayed, count:0, skipped:0, shuffle:0});
            }
        })
        albums.forEach(a => {
            songs.forEach(s => {
                if(a.name == s.album) {
                    const index = albums.findIndex(i => i.name == s.album);
                    albums[index].author == s.author;
                    albums[index].count += s.count;
                    albums[index].minsPlayed += s.minsPlayed;
                    albums[index].skipped += s.skipped;
                    albums[index].shuffle += s.shuffle;
                }
            })
        })
        return albums;
    }


    return {
        getData,
        mostStreamedSongs,
        mostStreamedAlbums,
        mostStreamedAuthors,
        songDetail,
        albumDetail,
        authorDetail,
        totalHoursListened,
        genreDetails,
        reanalizeAlbum
    };
};

module.exports = analyzer;