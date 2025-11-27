// Streaming Analyzer Model

const JSZip = require("jszip");
const genreFinder = require('./genres')

// Main factory function — returns a model object with all analysis methods
let analyzer = function () {

    const Genre = require('./genreSchema');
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
                    counts[index].tsStats.push({ ts: e.ts, skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country: e.conn_country });
                }
                else {
                    let tsArray = [];
                    tsArray.push({ ts: timestampToInt(e.ts), skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country: e.conn_country })
                    counts.push({ id: id, count: 1, ms: e.ms_played, tsStats: tsArray });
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
        return { id, name, author, album, msPlayed: ms, count, skipped, shuffle, tsStats: stats };
    }



    /**
    * Returns total listening time in hours.
    * Counts EVERY playback event (ms_played of all items).
    */
    function totalHoursListened(authors) {
        let totalMs = 0;
        authors.forEach(a => {
            totalMs += a.msPlayed;
        });
        const hours = totalMs / 3600000;
        return Math.round(hours);
    }

    function genreCount(songs) {
        let genres = [];
        songs.forEach(s => {
            if (!genres.some(g => g.genre == s.genre)) {
                genres.push({ genre: genre, count: 1 });
            }
            else {
                const index = genres.findIndex(i => i.genre == s.genre);
                genres[index].count++;
            }
        })
        let sortedGenres = genres.sort((a, b) => b.count - a.count);
        return sortedGenres;
    }

    /**
     * Returns a sorted list of detailed songs between two dates and without songs in the removed list
     * Input songs is a song list, like in data.songs
     * Both dates are an int in this format: yyyymmdd000000
     * RemovedElements contains 3 arrays; one of song IDs, one of album names, and one of author names
     * Can be called without dates to ignore time filters, or without remove list to use all songs 
     */

    function songsFilters(songs, dateStart = 0, dateEnd = 0, removedElements = { songs: [], albums: [], authors: [] }) { // Not tested
        let songList = songs;
        if (removedElements != { songs: [], albums: [], authors: [] }) {
            songList = songs.filter(s => { !removedElements.songs.some(x => x == s.id) && !removedElements.albums.some(x => x == x.album) && !removedElements.authors.some(x => x == x.author) });
        }
        songList.forEach(s => {
            let filteredTsStats = s.tsStats
            if (dateStart != 0 && dateEnd != 0) {
                filteredTsStats = s.tsStats.filter(t => { t.ts <= dateEnd && t.ts >= dateStart });
            }
            s.count = filteredTsStats.length;
            s.msPlayed = filteredTsStats.reduce((a, b) => a + b.ms, 0);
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
    function reanalyzeAlbum(songs) {
        let albums = [];
        songs.map(s => {
            if (!albums.some(x => x.name == s.album)) {
                albums.push({ name: s.album, author: s.author, msPlayed: 0, count: 0, skipped: 0, shuffle: 0 });
            }
        })
        albums.forEach(a => {
            songs.forEach(s => {
                if (a.name == s.album) {
                    const index = albums.findIndex(i => i.name == s.album);
                    albums[index].author == s.author;
                    albums[index].count += s.count;
                    albums[index].msPlayed += s.msPlayed;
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
    function reanalyzeAuthor(songs) {
        let authors = [];
        songs.map(s => {
            if (!authors.some(x => x.name == s.author)) {
                authors.push({ name: s.author, msPlayed: 0, count: 0, skipped: 0, shuffle: 0 });
            }
        })
        authors.forEach(a => {
            songs.forEach(s => {
                if (a.name == s.author) {
                    const index = authors.findIndex(i => i.name == s.author);
                    authors[index].count += s.count;
                    authors[index].msPlayed += s.msPlayed;
                    authors[index].skipped += s.skipped;
                    authors[index].shuffle += s.shuffle;
                }
            })
        })
        const sorted = authors.sort((a, b) => b.msPlayed - a.msPlayed);
        return sorted;
    }

    function countriesCount(songs) { //Not tested
        let countries = []
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                if (!countries.some(c => c.country == x.country)) {
                    countries.push({ country: x.country, count: 1 })
                }
                else {
                    const index = countries.findIndex(c => c.country == x.country);
                    countries[index].count++;
                }
            })
        })
        return countries;
    }

    /**
     * Takes an array of songs and a timezone(HH0000)
     * Returns an array containing count per hour
     */
    function hourCount(songs, timezone) { // Not Tested
        let counts = [];
        for (let t = 0; t < 24; t += 1) {
            counts.push({ time: t, count: 0 })
        }
        songs.forEach(s => {
            s.tsStats.forEach(t => {
                let hour = Math.floor(((t.ts % 1000000) + timezone) / 10000);
                const index = counts.findIndex(i => i.time == hour);
                counts[index].count++;
            })
        })
        return counts
    }

    function yearArray(songs) {
        let firstYear = 3000;
        let lastYear = 0
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                year = x.ts % 10000000000;
                if(year < firstYear) {
                    firstYear = year
                }
                if(year > lastYear) {
                    lastYear = year;
                }
            })
        }) 
        let yearList = [];
        if(firstYear != 3000 && lastYear != 0) {
            for(let x = firstYear; x <= lastYear; x++) {
                yearList.push(x);
            }
        }
        return yearList;
    }

    function setTokenProvider(fn) {
        getToken = fn;
    }

    // async function getGenreFromURI(uris) {
    //     try {
    //         if (!uris) return null;
    //         if (!getToken) throw new Error("Token provider not set.");

    //         const token = await getToken();
    //         //Array of trackIDs
    //         const trackIds = uris.forEach(uri => uri.split(":").pop())
    //         assert(trackIds.length <= 50);

    //         const reqUrl = `https://api.spotify.com/v1/tracks?ids=${trackIds.join(",")}`;


    //         const trackResponse = await fetch(reqUrl, {
    //             headers: { Authorization: `Bearer ${token}` }
    //         });
    //         const track = await trackResponse.json();

    //         if (!track.artists || track.artists.length === 0) return null;

    //         const artistId = track.artists[0].id;

    //         const aRes = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
    //             headers: { Authorization: `Bearer ${token}` }
    //         });
    //         const artist = await aRes.json();

    //         return artist.genres?.[0] ?? null;

    //     } catch (err) {
    //         console.error("Spotify genre error:", err);
    //         return null;
    //     }
    // }

    async function fillGenres(songs, dictionary) {
        let newDictionary = dictionary;
        songs.forEach(s => {
            if (newDictionary.some(d => d.id == s.id)) {
                const index = newDictionary.findIndex(i => i.URI == s.id);
                s.genre = newDictionary[index].genre;
            }
            else {
                let genre = getGenreFromURI(s.id);
                s.genre = genre;
                newDictionary.push({ URI: s.id, genre: genre });
            }
        })
        return { songs: songs, dictionary: newDictionary };
    }

    async function getGenres(songs) {
        try {
            let token = await getToken();
            console.log("Got token")
            await genreFinder(songs, token);
        } catch (error) {
            console.log(error)
        }
    }

    // TODO: consider each song is played more than once, so when counting genre add song count instead of 1 (verify it works correctly)
    async function getSongsGenresCount(songs) {
    
        try {
            console.log("Starting getSongsGenresCount...");
            //First we search genres and add them to the database
            if (!getToken) {
                throw new Error("Token provider not set.");
            }

            //Now that the genres are in the database, we have to get a count of the genres
            const artistNamesInSongs = songs.map(s => s.author);
            const genreDocs = await Genre.find({ artistName: { $in: artistNamesInSongs } }).lean();

            if (!genreDocs || genreDocs.length === 0) {
                console.log("Genre dictionary is empty. Cannot count genres.");
                return {};
            }
            console.log("Genre dictionary found. Mapping genres to authors.");

            // Create an efficient lookup map: { artistName: genre }
            const authorToGenreMap = genreDocs.reduce((map, doc) => {
                map[doc.artistName] = doc.genre;
                return map;
            }, {});

            let genreCount = {};
            songs.forEach(s => {
                const songGenre = authorToGenreMap[s.author];
                if (songGenre) {
                    if (!genreCount[songGenre]) {
                        genreCount[songGenre] = 1;
                    } else {
                        genreCount[songGenre] = genreCount[songGenre] + s.count;
                    }
                }
            });
            console.log("Finished counting genres:", genreCount);
            return genreCount;


        } catch (error) {
            console.error("Error in getSongsGenresCount:", error.message);
            return {}; // Return an empty object on error to avoid 'undefined'
        }
    }


    return {
        getData,
        mostStreamedSongs,
        songDetail,
        totalHoursListened,
        genreCount,
        songsFilters,
        reanalyzeAlbum,
        reanalyzeAuthor,
        countriesCount,
        hourCount,
        setTokenProvider,
        getGenres,
        yearArray,
        fillGenres,
        getSongsGenresCount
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