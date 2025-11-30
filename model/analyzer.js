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
                    counts[index].tsStats.push({ ts: timestampToInt(e.ts), skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country: e.conn_country });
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
        let stats = song.tsStats;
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
            if (s.genre && s.genre !== 'unknown' && s.genre !== 'undefined') {
                if (!genres.some(g => g.genre == s.genre)) {
                    genres.push({ genre: s.genre, count: 1 });
                }
                else {
                    const index = genres.findIndex(i => i.genre == s.genre);
                    genres[index].count += s.count;
                }
            }
        })
        //console.log("Genres are: ", genres)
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

    function songsFilters(songs, dateStart = 0, dateEnd = 100000000000000, removedElements) { // Not tested
        //console.log(songs)
        let songList = songs;
        //console.log(songList);
        if (removedElements != null) {
            songList = songs.filter(s =>
                !removedElements.songs.some(id => id === s.id) &&
                !removedElements.albums.some(albumName => albumName === s.album) &&
                !removedElements.authors.some(authorName => authorName === s.author)
            );
        }
        let list = [];
        for (let i = 0; i < songList.length; i++) {
            const song = songList[i];
            let filteredTsStats = song.tsStats.filter(t => t.ts <= dateEnd && t.ts >= dateStart);
            if (filteredTsStats.length > 0) {
                // Create a shallow copy to preserve original song properties like genre, author, etc.
                let s = { ...song };
                s.count = filteredTsStats.length;
                s.msPlayed = filteredTsStats.reduce(((a, b) => a + b.ms), 0);
                s.skipped = filteredTsStats.filter(t => t.skipped).length;
                s.shuffle = filteredTsStats.filter(t => t.shuffle).length;
                s.tsStats = filteredTsStats;
                list.push(s);
            }
        }
        songList = list.filter(s => s.count > 0);
        //console.log(songList)
        return songList;
    }



    /**
     * Takes an array of song objects (from user data)
     * Returns a sorted array of detailed albums
     * Can be called without dates for standard analysis
     */
    function reanalyzeAlbum(songs) {
        let albums = [];
        songs.forEach(s => {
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
        songs.forEach(s => {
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
        for (let i = 0; i < songs.length; i++) {
            const tsStats = songs[i].tsStats;
            for (let j = 0; j < tsStats.length; j++) {
                let t = tsStats[j];
                let hour = Math.floor(((t.ts % 1000000) + timezone) / 10000) % 24; // normalize
                if (hour < 0) hour += 24;
        
                // increment count
                counts[hour].count++;
            }
        }        
        return counts
    }

    function yearArray(songs) {
        let firstYear = 3000;
        let lastYear = 0
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                year = Math.floor(x.ts / 10000000000);
                if (year < firstYear) {
                    firstYear = year
                }
                if (year > lastYear) {
                    lastYear = year;
                }
            })
        })
        let yearList = [];
        if (firstYear != 3000 && lastYear != 0) {
            let x = firstYear
            while (x <= lastYear) {
                yearList.push(x);
                x++;
            }
        }
        yearStrings = yearList.map(y => String(y));
        return yearStrings;
    }

    function peakMonthSeason(songs) {
        let months = [];
        for (let i = 0; i <= 12; i++) {
            months.push({month: i, count: 0});
        }
        let seasons = [{season: "summer", count:0}, {season: "fall", count:0}, {season: "winter", count:0}, {season: "spring", count:0}];
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                let monthDay = (Math.floor(x.ts / 1000000)) % 10000;
                if(monthDay < 200) {
                    months[0].count++;
                    seasons[2].count++;
                }
                if(monthDay >= 200 && monthDay < 300) {
                    months[1].count++;
                    seasons[2].count++;
                }
                if(monthDay >= 300 && monthDay < 320) {
                    months[2].count++;
                    seasons[2].count++;
                }
                if(monthDay >= 320 && monthDay < 400) {
                    months[2].count++;
                    seasons[3].count++;
                }if(monthDay >= 400 && monthDay < 500) {
                    months[3].count++;
                    seasons[3].count++;
                }
                if(monthDay >= 500 && monthDay < 600) {
                    months[4].count++;
                    seasons[3].count++;
                }
                if(monthDay >= 600 && monthDay < 621) {
                    months[5].count++;
                    seasons[3].count++;
                }
                if(monthDay >= 621 && monthDay < 700) {
                    months[5].count++;
                    seasons[0].count++;
                }
                if(monthDay >= 700 && monthDay < 800) {
                    months[6].count++;
                    seasons[0].count++;
                }
                if(monthDay >= 800 && monthDay < 900) {
                    months[7].count++;
                    seasons[0].count++;
                }
                if(monthDay >= 900 && monthDay < 922) {
                    months[8].count++;
                    seasons[0].count++;
                }
                if(monthDay >= 922 && monthDay < 1000) {
                    months[8].count++;
                    seasons[1].count++;
                }
                if(monthDay >= 1000 && monthDay < 1100) {
                    months[9].count++;
                    seasons[1].count++;
                }
                if(monthDay >= 1100 && monthDay < 1200) {
                    months[10].count++;
                    seasons[1].count++;
                }
                if(monthDay >= 1200 && monthDay < 1221) {
                    months[11].count++;
                    seasons[1].count++;
                }
                if(monthDay >= 1221) {
                    months[11].count++;
                    seasons[2].count++;
                }
            })
        })
        let highestMonth = 0;
        let highestSeason = "";
        let maxCount = 0;
        months.forEach(m => {
            if(m.count > maxCount) {
                highestMonth = m.month;
            }
        })
        maxCount = 0;
        seasons.forEach(s => {
            if(s.count > maxCount) {
                highestSeason = s.season;
            }
        })
        return {month: highestMonth, season: highestSeason};
    }

    function setTokenProvider(fn) {
        getToken = fn;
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

            return genreCount;


        } catch (error) {
            console.error("Error in getSongsGenresCount:", error.message);
            return {}; // Return an empty object on error to avoid 'undefined'
        }
    }

    async function setSongsGenres(songs) {
        try {
            let authors = songs.map(song => song.author);
            const uniqueAuthors = [...new Set(authors)];
            const result = await Genre.find({ artistName: { $in: uniqueAuthors } }).lean();

            //convert to one object
            const authorMap = {};
            for (const obj of result) {
                authorMap[obj.artistName] = obj.genre;
            }

            songs.forEach(song => {
                song.genre = authorMap[song.author];
            });

            return songs;
        } catch (error) {
            console.error("Error in setSongsGenres:", error.message)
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
        peakMonthSeason,
        getSongsGenresCount,
        setSongsGenres
    };
};

/**
 * Returns an int representing the date and time
 * Transforms a spotify timestamp from string to an int with the format: YYYYMMDDHHMMSS
 */
function timestampToInt(ts) {
    return Number(ts.slice(0, 4) + ts.slice(5, 7) + ts.slice(8, 10) + ts.slice(11, 13) + ts.slice(14, 16) + ts.slice(17, 19));
}

module.exports = analyzer()