// Streaming Analyzer Model

const fs = require('fs-extra');
const path = require('path');
const JSZip = require("jszip");

// Main factory function — returns a model object with all analysis methods
let analyzer = function () {

    let getToken = null;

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
        data = data.filter(x => x.audiobook_title == null && x.episode_name == null);
        data.forEach(e => {
            if (e.ms_played > 29999) {
                const id = e.spotify_track_uri;
                if (counts.some(v => v.id == id)) {
                    const index = counts.findIndex(i => i.id == id)
                    counts[index].count++;
                    counts[index].ms += e.ms_played;
                    counts[index].tsStats.push({ts: e.ts, skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country:e.conn_country});
                }
                else {
                    let tsArray = [];
                    tsArray.push({ts: timestampToInt(e.ts), skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country:e.conn_country})
                    counts.push({ id: id, count: 1, ms:e.ms_played, tsStats: tsArray});
                }
            }
        })
        const sorted = counts.sort((a, b) => b.count - a.count);
        return sorted;
    }

    /**
     * Returns detailed statistics about one specific song.
     * Includes total minutes played, artist, album, count, skips, and shuffle count.
     */
    function songDetail(song, data) { 
        let id = song.id, name = "", ms = song.ms, author = "", album = "", count = song.count, skipped = 0, shuffle = 0;

        data.forEach(e => {
            if (e.spotify_track_uri === id) {
                name = e.master_metadata_track_name;
                author = e.master_metadata_album_artist_name;
                album = e.master_metadata_album_album_name;
            }
        });

        skipped = song.tsStats.filter(x => x.skipped).length;
        shuffle = song.tsStats.filter(x => x.shuffle).length;
        let stats = song.tsStats
        const mins = Math.floor(ms / 1000 / 60);
        return {id, name, author, album, minsPlayed: mins, count, skipped, shuffle, tsStats: stats};
    }


    /**
     * Finds the most streamed albums.
     * Each album is counted only if songs were played ≥30 seconds.
     */

    function mostStreamedAlbums(data) { 
        let counts = [];
        data = data.filter(x => x.audiobook_title == null && x.episode_name == null);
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
        data = data.filter(x => x.audiobook_title == null && x.episode_name == null);
        data.forEach(e => {
            if (e.ms_played > 29999) {
                const author = e.master_metadata_album_artist_name;
                if (counts.some(v => v.author == author)) {
                    const index = counts.findIndex(i => i.author == author)
                    counts[index].count++;
                    counts[index].ms += e.ms_played;
                }
                else counts.push({ author: author, count: 1, ms: e.ms_played})
            }
        })
        const sorted = counts.sort((a, b) => b.ms - a.ms);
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
    function totalHoursListened(authors) {
        let totalMs = 0;
        authors.forEach(e => {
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
     * Returns a sorted list of detailed songs between two dates and without songs in the removed list
     * Input songs is a song list, like in data.songs
     * Both dates are an int in this format: yyyymmdd000000
     * RemovedSongs is a list of IDs of songs to remove
     * Can be called without dates to ignore time filters, or without remove list to use all songs 
     */

    function songsFilters(songs, dateStart = 0, dateEnd = 0, removedSongs = []) { // Not tested
        let songList = songs.filter(s => {!removedSongs.some(x => x == s.id)});
        songList.forEach(s => {
            let filteredTsStats = s.tsStats
            if(dateStart != 0 && dateEnd != 0) {
                filteredTsStats = s.tsStats.filter(t => {t.ts <= dateEnd && t.ts >= dateStart});
            }
            s.count = filteredTsStats.length;
            s.minsPlayed = filteredTsStats.reduce((a, b) => a + b.ms, 0)/60000;
            s.skipped = filteredTsStats.reduce((a, b) => a + b.skipped ? 1 : 0, 0);
            s.shuffle = filteredTsStats.reduce((a, b) => a + b.shuffle ? 1 : 0, 0);
            s.tsStats = filteredTsStats;
        })
        songList = songList.filter(s => s.count >= 0);
        return songList;
    }


    /**
     * Takes an array of song objects (from user data)
     * Returns a sorted array of detailed albums
     * Can be called without dates for standard analysis
     */
    function reanalyzeAlbum(songs, dateStart = 0, dateEnd = 0) { // Not tested
        let albums = [];
        let songList = songs;
        if(dateStart != 0 && dateEnd != 0) {
            songList = songsFilters(songList, dateStart, dateEnd)
        }
        songList.map(s => {
            if(!albums.some(x => x.name == s.album)) {
                albums.push({name: s.album, author: s.author, minsPlayed:0 , count:0, skipped:0, shuffle:0});
            }
        })
        albums.forEach(a => {
            songList.forEach(s => {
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

    /**
     * Takes an array of song objects (from user data)
     * Returns a sorted array of detailed authors
     * Can be called without dates for standard analysis
     */
    function reanalyzeAuthor(songs, dateStart = 0, dateEnd = 0) { // Not tested
        let authors = [];
        let songList = songs;
        if(dateStart != 0 && dateEnd != 0) {
            songList = songsFilters(songList, dateStart, dateEnd)
        }
        songList.map(s => {
            if(!authors.some(x => x.name == s.author)) {
                authors.push({name: s.author, minsPlayed: 0, count:0, skipped:0, shuffle:0});
            }
        })
        authors.forEach(a => {
            songList.forEach(s => {
                if(a.name == s.author) {
                    const index = authors.findIndex(i => i.name == s.author);
                    authors[index].count += s.count;
                    authors[index].minsPlayed += s.minsPlayed;
                    authors[index].skipped += s.skipped;
                    authors[index].shuffle += s.shuffle;
                }
            })
        })
        return authors;
    }

    function countriesCount(songs) { //Not tested
        let countries = []
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                if(!countries.some(c => c.country == x.country)) {
                    countries.push({country: x.country, count: 1})
                }
                else {
                    const index = countries.findIndex(c => c.country == x.country);
                    countries[index].count++;
                }
            })
        })
        return countries;
    }

    function setTokenProvider(fn) {
        getToken = fn;
    }    

    async function getGenreFromURI(uri) {
        try {
            if (!uri) return null;
            if (!getToken) throw new Error("Token provider not set.");
    
            const token = await getToken();
            const trackId = uri.split(":").pop();
    
            const tRes = await fetch(`https://api.spotify.com/v1/tracks/${trackId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const track = await tRes.json();
    
            if (!track.artists || track.artists.length === 0) return null;
    
            const artistId = track.artists[0].id;
    
            const aRes = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const artist = await aRes.json();
    
            return artist.genres?.[0] ?? null;
    
        } catch (err) {
            console.error("Spotify genre error:", err);
            return null;
        }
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
        songsFilters,
        reanalyzeAlbum,
        reanalyzeAuthor,
        countriesCount,
        setTokenProvider,
        getGenreFromURI
    };
};

/**
 * Returns an int representing the date and time
 * Transforms a spotify timestamp from string to an int with the format: YYYYMMDDHHMMSS
 */
function timestampToInt(ts) {
        return Number(ts.slice(0, 4) + ts.slice(5, 7) + ts.slice(8, 10) + ts.slice(11, 12) + ts.slice(13, 15) + ts.slice(16, 18));
}



module.exports = analyzer();