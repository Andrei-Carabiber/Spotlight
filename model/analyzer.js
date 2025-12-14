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
        const songMap = new Map();
        data = data.filter(x => x.audiobook_title == null && x.episode_name == null);
        data.forEach(e => {
            if (e.ms_played > 29999) {
                const id = e.spotify_track_uri;
                let song = songMap.get(id);
                if (song) {
                    song.msPlayed += e.ms_played;
                    song.count++;
                    if (e.skipped) { song.skipped++ }
                    if (e.shuffle) { song.shuffle++ }
                    song.tsStats.push({ ts: timestampToInt(e.ts), skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country: e.conn_country });
                } else {
                    let tsArray = [];
                    tsArray.push({ ts: timestampToInt(e.ts), skipped: e.skipped, shuffle: e.shuffle, ms: e.ms_played, country: e.conn_country });
                    songMap.set(id, {
                        id,
                        name: e.master_metadata_track_name,
                        author: e.master_metadata_album_artist_name,
                        album: e.master_metadata_album_album_name,
                        msPlayed: e.ms_played,
                        count: 1,
                        skipped: e.skipped,
                        shuffle: e.shuffle,
                        tsStats: tsArray
                    });
                }
            }
        });
        const counts = Array.from(songMap.values());
        const sorted = counts.sort((a, b) => b.count - a.count);
        return sorted;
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

    //Return sorted array of most common listened genres given an array of songs
    function genreCount(songs) {
        const genreMap = new Map();

        songs.forEach(s => {
            if (s.genre && s.genre !== 'unknown' && s.genre !== 'undefined') {
                const currentCount = genreMap.get(s.genre) || 0;
                genreMap.set(s.genre, currentCount + s.count);
            }
        });

        const genres = Array.from(genreMap, ([genre, count]) => ({ genre, count }));

        const sortedGenres = genres.sort((a, b) => b.count - a.count);
        return sortedGenres;
    }

    /**
     * Returns a sorted list of detailed songs between two dates and without songs in the removed list
     * Input songs is a song list, like in data.songs
     * Both dates are an int in this format: yyyymmdd000000
     * RemovedElements contains 3 arrays; one of song IDs, one of album names, and one of author names
     * Can be called without dates to ignore time filters, or without remove list to use all songs 
     */

    function songsFilters(songs, dateStart = 0, dateEnd = 100000000000000, removedElements = null) { // Not tested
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


    function songsFilters2(
        songs,
        dateStart = 0,
        dateEnd = 100000000000000,
        removedElements = null
    ) {
        let songList = songs;

        if (removedElements) {
            songList = songList.filter(s =>
                !removedElements.songs?.includes(s.id) &&
                !removedElements.albums?.includes(s.album) &&
                !removedElements.authors?.includes(s.author)
            );
        }

        const list = [];

        for (const song of songList) {
            const filteredTsStats = song.tsStats.filter(
                t => t.ts >= dateStart && t.ts <= dateEnd
            );

            if (filteredTsStats.length === 0) continue;

            const s = song.toObject();

            s.count = filteredTsStats.length;
            s.msPlayed = filteredTsStats.reduce((a, b) => a + b.ms, 0);
            s.skipped = filteredTsStats.filter(t => t.skipped).length;
            s.shuffle = filteredTsStats.filter(t => t.shuffle).length;
            s.tsStats = filteredTsStats;

            list.push(s);
        }

        return list;
    }




    /**
     * Takes an array of song objects (from user data)
     * Returns a sorted array of detailed albums
     * Can be called without dates for standard analysis
     */
    function reanalyzeAlbum(songs) {
        const albumMap = new Map();
        songs.forEach(s => {
            let album = albumMap.get(s.album);
            if (!album) {
                album = { name: s.album, author: s.author, msPlayed: 0, count: 0, skipped: 0, shuffle: 0 };
                albumMap.set(s.album, album);
            }
            album.count += s.count;
            album.msPlayed += s.msPlayed;
            album.skipped += s.skipped;
            album.shuffle += s.shuffle;
        });
        return Array.from(albumMap.values());
    }

    /**
     * Takes an array of song objects (from user data)
     * Returns a sorted array of detailed authors
     * Can be called without dates for standard analysis
     */
    function reanalyzeAuthor(songs) {
        const authorMap = new Map();
        songs.forEach(s => {
            let author = authorMap.get(s.author);
            if (!author) {
                author = { name: s.author, msPlayed: 0, count: 0, skipped: 0, shuffle: 0 };
                authorMap.set(s.author, author);
            }
            author.count += s.count;
            author.msPlayed += s.msPlayed;
            author.skipped += s.skipped;
            author.shuffle += s.shuffle;
        });
        const authors = Array.from(authorMap.values());
        const sorted = authors.sort((a, b) => b.msPlayed - a.msPlayed);
        return sorted;
    }

    function countriesCount(songs) { //Not tested
        const countryMap = new Map();
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                const currentCount = countryMap.get(x.country) || 0;
                countryMap.set(x.country, currentCount + 1);
            });
        });
        const countries = Array.from(countryMap, ([country, count]) => ({ country, count }));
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
            months.push({ month: i, count: 0 });
        }
        let seasons = [{ season: "summer", count: 0 }, { season: "fall", count: 0 }, { season: "winter", count: 0 }, { season: "spring", count: 0 }];
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                let monthDay = (Math.floor(x.ts / 1000000)) % 10000;
                if (monthDay < 200) {
                    months[0].count++;
                    seasons[2].count++;
                }
                if (monthDay >= 200 && monthDay < 300) {
                    months[1].count++;
                    seasons[2].count++;
                }
                if (monthDay >= 300 && monthDay < 320) {
                    months[2].count++;
                    seasons[2].count++;
                }
                if (monthDay >= 320 && monthDay < 400) {
                    months[2].count++;
                    seasons[3].count++;
                } if (monthDay >= 400 && monthDay < 500) {
                    months[3].count++;
                    seasons[3].count++;
                }
                if (monthDay >= 500 && monthDay < 600) {
                    months[4].count++;
                    seasons[3].count++;
                }
                if (monthDay >= 600 && monthDay < 621) {
                    months[5].count++;
                    seasons[3].count++;
                }
                if (monthDay >= 621 && monthDay < 700) {
                    months[5].count++;
                    seasons[0].count++;
                }
                if (monthDay >= 700 && monthDay < 800) {
                    months[6].count++;
                    seasons[0].count++;
                }
                if (monthDay >= 800 && monthDay < 900) {
                    months[7].count++;
                    seasons[0].count++;
                }
                if (monthDay >= 900 && monthDay < 922) {
                    months[8].count++;
                    seasons[0].count++;
                }
                if (monthDay >= 922 && monthDay < 1000) {
                    months[8].count++;
                    seasons[1].count++;
                }
                if (monthDay >= 1000 && monthDay < 1100) {
                    months[9].count++;
                    seasons[1].count++;
                }
                if (monthDay >= 1100 && monthDay < 1200) {
                    months[10].count++;
                    seasons[1].count++;
                }
                if (monthDay >= 1200 && monthDay < 1221) {
                    months[11].count++;
                    seasons[1].count++;
                }
                if (monthDay >= 1221) {
                    months[11].count++;
                    seasons[2].count++;
                }
            })
        })
        let highestMonth = 0;
        let highestSeason = "";
        let maxCount = 0;
        months.forEach(m => {
            if (m.count > maxCount) {
                highestMonth = m.month;
                maxCount = m.count;
            }
        })
        maxCount = 0;
        seasons.forEach(s => {
            if (s.count > maxCount) {
                highestSeason = s.season;
                maxCount = s.count;
            }
        })
        return { month: highestMonth, season: highestSeason };
    }

    function peakWeekDay(songs) {
        let dayCounter = { "Monday": 0, "Tuesday": 0, "Wednesday": 0, "Thursday": 0, "Friday": 0, "Saturday": 0, "Sunday": 0 };
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                let year = Math.floor(x.ts / 10000000000);
                let month = Math.floor((x.ts % 10000000000) / 1000000) - 1;
                let day = Math.floor((x.ts % 1000000) / 10000);
                let date = new Date(year, month, day);
                let weekday = date.toLocaleString('en-US', { weekday: 'long' });
                dayCounter[weekday]++;
            });
        });

        // Convert the dayCounter object to an array of [day, count] pairs
        const sortedDays = Object.entries(dayCounter)
            // Sort the array in descending order based on the count
            .sort(([, countA], [, countB]) => countB - countA);

        return sortedDays;
    }

    function longestStreak(songs) {
        // Extract all unique dates (YYYYMMDD)
        const dates = new Set();
        songs.forEach(s => {
            s.tsStats.forEach(stat => {
                // ts is YYYYMMDDHHMMSS, we want YYYYMMDD
                const dateStr = String(stat.ts).substring(0, 8);
                dates.add(dateStr);
            });
        });

        const sortedDates = Array.from(dates).sort();
        if (sortedDates.length === 0) return 0;

        let maxStreak = 0;
        let currentStreak = 0;
        let prevDate = null;

        for (const dateStr of sortedDates) {
            const year = parseInt(dateStr.substring(0, 4));
            const month = parseInt(dateStr.substring(4, 6)) - 1;
            const day = parseInt(dateStr.substring(6, 8));
            const currentDate = new Date(year, month, day);

            if (prevDate) {
                const diffTime = Math.abs(currentDate - prevDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    currentStreak = 1;
                }
            } else {
                currentStreak = 1;
            }

            if (currentStreak > maxStreak) {
                maxStreak = currentStreak;
            }

            prevDate = currentDate;
        }

        return maxStreak;
    }

    function averageListensPerWeek(songs) {
        if (!songs || songs.length === 0) return 0;

        // Extract all unique dates and count total plays
        const dates = new Set();
        let totalPlays = 0;

        songs.forEach(s => {
            s.tsStats.forEach(stat => {
                // ts is YYYYMMDDHHMMSS, we want YYYYMMDD
                const dateStr = String(stat.ts).substring(0, 8);
                dates.add(dateStr);
                totalPlays++;
            });
        });

        if (dates.size === 0) return 0;

        const sortedDates = Array.from(dates).sort();
        const firstDateStr = sortedDates[0];
        const lastDateStr = sortedDates[sortedDates.length - 1];

        // Parse first and last dates
        const firstYear = parseInt(firstDateStr.substring(0, 4));
        const firstMonth = parseInt(firstDateStr.substring(4, 6)) - 1;
        const firstDay = parseInt(firstDateStr.substring(6, 8));
        const firstDate = new Date(firstYear, firstMonth, firstDay);

        const lastYear = parseInt(lastDateStr.substring(0, 4));
        const lastMonth = parseInt(lastDateStr.substring(4, 6)) - 1;
        const lastDay = parseInt(lastDateStr.substring(6, 8));
        const lastDate = new Date(lastYear, lastMonth, lastDay);

        // Calculate total weeks
        const diffTime = Math.abs(lastDate - firstDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const totalWeeks = diffDays / 7;

        // Avoid division by zero
        if (totalWeeks === 0) return totalPlays;

        // Return average plays per week, rounded to 1 decimal place
        return Math.round((totalPlays / totalWeeks) * 10) / 10;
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

    /**
     * Returns 5 random songs whose count == 1
     */
    function getFiveOneReproduction(songs) {

        const oneCountSongs = songs.filter(s => s.count === 1);

        // Optimization: Pick random indices instead of shuffling the whole array
        const selected = [];
        if (oneCountSongs.length > 0) {
            const indices = new Set();
            while (selected.length < 5 && indices.size < oneCountSongs.length) {
                const idx = Math.floor(Math.random() * oneCountSongs.length);
                if (!indices.has(idx)) {
                    indices.add(idx);
                    selected.push(oneCountSongs[idx]);
                }
            }
        }

        selected.forEach(song => {
            if (song.tsStats && song.tsStats.length > 0) {
                const ts = String(song.tsStats[0].ts);

                const year = ts.slice(0, 4);
                const month = ts.slice(4, 6);
                const day = ts.slice(6, 8);

                song.firstListened = `${day}/${month}/${year}`;
            } else {
                song.firstListened = null;
            }
        });

        return selected;
    }


    /**
     * Returns 2 randoms songs whose count is == 3
     */
    function getTwoRandoms(songs) {

        const oneCountSongs = songs.filter(s => s.count === 3);

        // Optimization: Pick random indices instead of shuffling the whole array
        const selected = [];
        if (oneCountSongs.length > 0) {
            const indices = new Set();
            while (selected.length < 2 && indices.size < oneCountSongs.length) {
                const idx = Math.floor(Math.random() * oneCountSongs.length);
                if (!indices.has(idx)) {
                    indices.add(idx);
                    selected.push(oneCountSongs[idx]);
                }
            }
        }
        return selected;

    }

    // returns song with highest count on a certain day (ex: bithday)
    function highestByDay(songs, day) {
        const songMap = new Map();
        songs.forEach(s => {
            const id = s.id;
            s.tsStats.forEach(x => {
                let tsDay = Math.floor(x.ts / 1000000) % 10000;
                if (tsDay == day) {
                    let count = songMap.get(id);
                    if (count) {
                        count++;
                        songMap.set(id, { id: id, count: count });
                    } else {
                        songMap.set(id, { id: id, count: 1 });
                    }
                }
            })
        })
        sorted = Array.from(songMap.values()).sort((a, b) => b.count - a.count);
        return sorted[0];
    }

    function highestMsDay(songs) {
        const dateMap = new Map();
        dateMap.set(0, { date: 0, ms: 0 })
        songs.forEach(s => {
            s.tsStats.forEach(x => {
                let date = Math.floor(x.ts / 1000000);
                let info = dateMap.get(date);
                if (info) {
                    let newMs = info.ms + x.ms;
                    dateMap.set(date, { date: date, ms: newMs })
                }
                else {
                    dateMap.set(date, { date: date, ms: x.ms })
                }
            })
        })
        let sorted = Array.from(dateMap.values()).filter(x => x.ms < 86400000).sort((a, b) => b.ms - a.ms);

        function helper(s) {
            let day = s.date % 100;
            let monthNumber = Math.floor(s.date / 100) % 100;
            let months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            let month = months[monthNumber - 1];
            let year = Math.floor(s.date / 10000);
            return { date: `${day} ${month} ${year}`, ms: Math.floor(s.ms / 60000) }
        }

        let result = sorted.slice(0, 5).map(s => helper(s));
        return result;
    }

    /**
     * Returns an object containing information (name, artist, date) about
     * the oldest song listened by the user
     */
    function getOldestStreamedSong(songs) {
        if (!Array.isArray(songs) || songs.length === 0) return null;

        let oldest = null;
        let oldestTS = null; // used only for comparing 

        songs.forEach(song => {
            const stats = song.tsStats || [];
            stats.forEach(stat => {
                const ts = String(stat.ts);

                if (!oldestTS || ts < oldestTS) {
                    oldestTS = ts;

                    const year = ts.slice(0, 4);
                    const month = ts.slice(4, 6);
                    const day = ts.slice(6, 8);

                    oldest = {
                        name: song.name,
                        author: song.author,
                        ts: `${day}/${month}/${year}`
                    };
                }
            });
        });

        return oldest;
    }

    function getRandom(songs) {

        const filteredByShuffle = songs.filter(s => s.shuffle >= 3);

        if (filteredByShuffle.length === 0) return null;
        return filteredByShuffle[Math.floor(Math.random() * filteredByShuffle.length)];
    }

    function getTopFiveShuffle(songs) {
        return songs
            .slice()
            .sort((a, b) => b.shuffle - a.shuffle)
            .slice(0, 5);
    }

    function getTopFiveSkipped(songs) {
        return songs
            .slice()
            .sort((a, b) => b.skipped - a.skipped)
            .slice(0, 5);
    }

    function averageNewSongsPerWeek(songs) {
        if (!songs || songs.length === 0) return 0;

        let minTs = Infinity;
        let maxTs = 0;

        // Iterate through all songs and their timestamps to find global min and max
        songs.forEach(s => {
            if (s.tsStats && s.tsStats.length > 0) {
                s.tsStats.forEach(stat => {
                    if (stat.ts < minTs) minTs = stat.ts;
                    if (stat.ts > maxTs) maxTs = stat.ts;
                });
            }
        });

        if (minTs === Infinity) return 0;

        // Helper to parse YYYYMMDDHHMMSS to Date
        function parseTs(ts) {
            const str = String(ts);
            const y = parseInt(str.substring(0, 4));
            const m = parseInt(str.substring(4, 6)) - 1;
            const d = parseInt(str.substring(6, 8));
            return new Date(y, m, d);
        }

        const startDate = parseTs(minTs);
        const endDate = parseTs(maxTs);

        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const totalWeeks = diffDays / 7;

        if (totalWeeks === 0) return songs.length;

        // Round to 1 decimal place
        return Math.round((songs.length / totalWeeks) * 10) / 10;
    }


    function calculateRepeatRate(songs) {
        if (!songs || songs.length === 0) return 0;

        let totalPlays = 0;
        songs.forEach(s => {
            totalPlays += s.count; // s.count should hold the number of plays for that unique song
        });

        if (totalPlays === 0) return 0;

        const uniqueSongs = songs.length;
        const repeatRate = ((totalPlays - uniqueSongs) / totalPlays) * 100;

        return Math.round(repeatRate); // Return as integer percentage
    }

    function countryMap(country) {
        const isoToName = {
            "AF": "🇦🇫Afghanistan",
            "AX": "🇦🇽Aland Islands",
            "AL": "🇦🇱Albania",
            "DZ": "🇩🇿Algeria",
            "AS": "🇦🇸American Samoa",
            "AD": "🇦🇩Andorra",
            "AO": "🇦🇴Angola",
            "AI": "🇦🇮Anguilla",
            "AQ": "🇦🇶Antarctica",
            "AG": "🇦🇬Antigua and Barbuda",
            "AR": "🇦🇷Argentina",
            "AM": "🇦🇲Armenia",
            "AW": "🇦🇼Aruba",
            "AU": "🇦🇺Australia",
            "AT": "🇦🇹Austria",
            "AZ": "🇦🇿Azerbaijan",
            "BS": "🇧🇸Bahamas",
            "BH": "🇧🇭Bahrain",
            "BD": "🇧🇩Bangladesh",
            "BB": "🇧🇧Barbados",
            "BY": "🇧🇾Belarus",
            "BE": "🇧🇪Belgium",
            "BZ": "🇧🇿Belize",
            "BJ": "🇧🇯Benin",
            "BM": "🇧🇲Bermuda",
            "BT": "🇧🇹Bhutan",
            "BO": "🇧🇴Bolivia",
            "BQ": "🇧🇶Bonaire, Sint Eustatius and Saba",
            "BA": "🇧🇦Bosnia and Herzegovina",
            "BW": "🇧🇼Botswana",
            "BV": "🇧🇻Bouvet Island",
            "BR": "🇧🇷Brazil",
            "IO": "🇮🇴British Indian Ocean Territory",
            "BN": "🇧🇳Brunei",
            "BG": "🇧🇬Bulgaria",
            "BF": "🇧🇫Burkina Faso",
            "BI": "🇧🇮Burundi",
            "KH": "🇰🇭Cambodia",
            "CM": "🇨🇲Cameroon",
            "CA": "🇨🇦Canada",
            "CV": "🇨🇻Cape Verde",
            "KY": "🇰🇾Cayman Islands",
            "CF": "🇨🇫Central African Republic",
            "TD": "🇹🇩Chad",
            "CL": "🇨🇱Chile",
            "CN": "🇨🇳China",
            "CX": "🇨🇽Christmas Island",
            "CC": "🇨🇨Cocos (Keeling) Islands",
            "CO": "🇨🇴Colombia",
            "KM": "🇰🇲Comoros",
            "CG": "🇨🇬Congo",
            "CD": "🇨🇩Congo (DRC)",
            "CK": "🇨🇰Cook Islands",
            "CR": "🇨🇷Costa Rica",
            "CI": "🇨🇮Côte d'Ivoire",
            "HR": "🇭🇷Croatia",
            "CU": "🇨🇺Cuba",
            "CW": "🇨🇼Curacao",
            "CY": "🇨🇾Cyprus",
            "CZ": "🇨🇿Czech Republic",
            "DK": "🇩🇰Denmark",
            "DJ": "🇩🇯Djibouti",
            "DM": "🇩🇲Dominica",
            "DO": "🇩🇴Dominican Republic",
            "EC": "🇪🇨Ecuador",
            "EG": "🇪🇬Egypt",
            "SV": "🇸🇻El Salvador",
            "GQ": "🇬🇶Equatorial Guinea",
            "ER": "🇪🇷Eritrea",
            "EE": "🇪🇪Estonia",
            "SZ": "🇸🇿Eswatini",
            "ET": "🇪🇹Ethiopia",
            "FK": "🇫🇰Falkland Islands",
            "FO": "🇫🇴Faroe Islands",
            "FJ": "🇫🇯Fiji",
            "FI": "🇫🇮Finland",
            "FR": "🇫🇷France",
            "GF": "🇬🇫French Guiana",
            "PF": "🇵🇫French Polynesia",
            "TF": "🇹🇫French Southern Territories",
            "GA": "🇬🇦Gabon",
            "GM": "🇬🇲Gambia",
            "GE": "🇬🇪Georgia",
            "DE": "🇩🇪Germany",
            "GH": "🇬🇭Ghana",
            "GI": "🇬🇮Gibraltar",
            "GR": "🇬🇷Greece",
            "GL": "🇬🇱Greenland",
            "GD": "🇬🇩Grenada",
            "GP": "🇬🇵Guadeloupe",
            "GU": "🇬🇺Guam",
            "GT": "🇬🇹Guatemala",
            "GG": "🇬🇬Guernsey",
            "GN": "🇬🇳Guinea",
            "GW": "🇬🇼Guinea-Bissau",
            "GY": "🇬🇾Guyana",
            "HT": "🇭🇹Haiti",
            "HM": "🇭🇲Heard Island and McDonald Islands",
            "VA": "🇻🇦Holy See",
            "HN": "🇭🇳Honduras",
            "HK": "🇭🇰Hong Kong",
            "HU": "🇭🇺Hungary",
            "IS": "🇮🇸Iceland",
            "IN": "🇮🇳India",
            "ID": "🇮🇩Indonesia",
            "IR": "🇮🇷Iran",
            "IQ": "🇮🇶Iraq",
            "IE": "🇮🇪Ireland",
            "IM": "🇮🇲Isle of Man",
            "IL": "🇮🇱Israel",
            "IT": "🇮🇹Italy",
            "JM": "🇯🇲Jamaica",
            "JP": "🇯🇵Japan",
            "JE": "🇯🇪Jersey",
            "JO": "🇯🇴Jordan",
            "KZ": "🇰🇿Kazakhstan",
            "KE": "🇰🇪Kenya",
            "KI": "🇰🇮Kiribati",
            "KP": "🇰🇵North Korea",
            "KR": "🇰🇷South Korea",
            "KW": "🇰🇼Kuwait",
            "KG": "🇰🇬Kyrgyzstan",
            "LA": "🇱🇦Laos",
            "LV": "🇱🇻Latvia",
            "LB": "🇱🇧Lebanon",
            "LS": "🇱🇸Lesotho",
            "LR": "🇱🇷Liberia",
            "LY": "🇱🇾Libya",
            "LI": "🇱🇮Liechtenstein",
            "LT": "🇱🇹Lithuania",
            "LU": "🇱🇺Luxembourg",
            "MO": "🇲🇴Macao",
            "MG": "🇲🇬Madagascar",
            "MW": "🇲🇼Malawi",
            "MY": "🇲🇾Malaysia",
            "MV": "🇲🇻Maldives",
            "ML": "🇲🇱Mali",
            "MT": "🇲🇹Malta",
            "MH": "🇲🇭Marshall Islands",
            "MQ": "🇲🇶Martinique",
            "MR": "🇲🇷Mauritania",
            "MU": "🇲🇺Mauritius",
            "YT": "🇾🇹Mayotte",
            "MX": "🇲🇽Mexico",
            "FM": "🇫🇲Micronesia",
            "MD": "🇲🇩Moldova",
            "MC": "🇲🇨Monaco",
            "MN": "🇲🇳Mongolia",
            "ME": "🇲🇪Montenegro",
            "MS": "🇲🇸Montserrat",
            "MA": "🇲🇦Morocco",
            "MZ": "🇲🇿Mozambique",
            "MM": "🇲🇲Myanmar",
            "NA": "🇳🇦Namibia",
            "NR": "🇳🇷Nauru",
            "NP": "🇳🇵Nepal",
            "NL": "🇳🇱Netherlands",
            "NC": "🇳🇨New Caledonia",
            "NZ": "🇳🇿New Zealand",
            "NI": "🇳🇮Nicaragua",
            "NE": "🇳🇪Niger",
            "NG": "🇳🇬Nigeria",
            "NU": "🇳🇺Niue",
            "NF": "🇳🇫Norfolk Island",
            "MK": "🇲🇰North Macedonia",
            "MP": "🇲🇵Northern Mariana Islands",
            "NO": "🇳🇴Norway",
            "OM": "🇴🇲Oman",
            "PK": "🇵🇰Pakistan",
            "PW": "🇵🇼Palau",
            "PS": "🇵🇸Palestine",
            "PA": "🇵🇦Panama",
            "PG": "🇵🇬Papua New Guinea",
            "PY": "🇵🇾Paraguay",
            "PE": "🇵🇪Peru",
            "PH": "🇵🇭Philippines",
            "PN": "🇵🇳Pitcairn",
            "PL": "🇵🇱Poland",
            "PT": "🇵🇹Portugal",
            "PR": "🇵🇷Puerto Rico",
            "QA": "🇶🇦Qatar",
            "RE": "🇷🇪Reunion",
            "RO": "🇷🇴Romania",
            "RU": "🇷🇺Russia",
            "RW": "🇷🇼Rwanda",
            "BL": "🇧🇱Saint Barthelemy",
            "SH": "🇸🇭Saint Helena",
            "KN": "🇰🇳Saint Kitts and Nevis",
            "LC": "🇱🇨Saint Lucia",
            "MF": "🇲🇫Saint Martin",
            "PM": "🇵🇲Saint Pierre and Miquelon",
            "VC": "🇻🇨Saint Vincent and the Grenadines",
            "WS": "🇼🇸Samoa",
            "SM": "🇸🇲San Marino",
            "ST": "🇸🇹Sao Tome and Principe",
            "SA": "🇸🇦Saudi Arabia",
            "SN": "🇸🇳Senegal",
            "RS": "🇷🇸Serbia",
            "SC": "🇸🇨Seychelles",
            "SL": "🇸🇱Sierra Leone",
            "SG": "🇸🇬Singapore",
            "SX": "🇸🇽Sint Maarten",
            "SK": "🇸🇰Slovakia",
            "SI": "🇸🇮Slovenia",
            "SB": "🇸🇧Solomon Islands",
            "SO": "🇸🇴Somalia",
            "ZA": "🇿🇦South Africa",
            "GS": "🇬🇸South Georgia and South Sandwich Islands",
            "SS": "🇸🇸South Sudan",
            "ES": "🇪🇸Spain",
            "LK": "🇱🇰Sri Lanka",
            "SD": "🇸🇩Sudan",
            "SR": "🇸🇷Suriname",
            "SJ": "🇸🇯Svalbard and Jan Mayen",
            "SE": "🇸🇪Sweden",
            "CH": "🇨🇭Switzerland",
            "SY": "🇸🇾Syria",
            "TW": "🇹🇼Taiwan",
            "TJ": "🇹🇯Tajikistan",
            "TZ": "🇹🇿Tanzania",
            "TH": "🇹🇭Thailand",
            "TL": "🇹🇱Timor-Leste",
            "TG": "🇹🇬Togo",
            "TK": "🇹🇰Tokelau",
            "TO": "🇹🇴Tonga",
            "TT": "🇹🇹Trinidad and Tobago",
            "TN": "🇹🇳Tunisia",
            "TR": "🇹🇷Turkey",
            "TM": "🇹🇲Turkmenistan",
            "TC": "🇹🇨Turks and Caicos Islands",
            "TV": "🇹🇻Tuvalu",
            "UG": "🇺🇬Uganda",
            "UA": "🇺🇦Ukraine",
            "AE": "🇦🇪United Arab Emirates",
            "GB": "🇬🇧United Kingdom",
            "US": "🇺🇸United States",
            "UM": "🇺🇲United States Minor Outlying Islands",
            "UY": "🇺🇾Uruguay",
            "UZ": "🇺🇿Uzbekistan",
            "VU": "🇻🇺Vanuatu",
            "VE": "🇻🇪Venezuela",
            "VN": "🇻🇳Vietnam",
            "VG": "🇻🇬Virgin Islands (British)",
            "VI": "🇻🇮Virgin Islands (U.S.)",
            "WF": "🇼🇫Wallis and Futuna",
            "EH": "🇪🇭Western Sahara",
            "YE": "🇾🇪Yemen",
            "ZM": "🇿🇲Zambia",
            "ZW": "🇿🇼Zimbabwe",
            "XK": "🇽🇰Kosovo"
        };
        return isoToName[country];
    }

    return {
        getData,
        mostStreamedSongs,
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
        setSongsGenres,
        peakWeekDay,
        longestStreak,
        averageListensPerWeek,
        getFiveOneReproduction,
        highestByDay,
        highestMsDay,
        getTwoRandoms,
        getOldestStreamedSong,
        getRandom,
        getTopFiveShuffle,
        getTopFiveSkipped,
        averageNewSongsPerWeek,
        calculateRepeatRate,
        songsFilters2,
        countryMap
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