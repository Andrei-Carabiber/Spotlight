function refresh_top_authors() {
    let totalHours = spotifyData?.totalHours
    let topAuthors = (spotifyData?.authors)
        ? spotifyData.authors
            .sort((a, b) => (b.msPlayed || 0) - (a.msPlayed || 0))
            .filter(artist => artist.name)
            // .slice(0, 10)
            .map(artist => ({
                name: artist.name || 'Unknown',
                plays: artist.count || 0,
                hours: (artist.msPlayed / 3600000) || 0,
                msPlayed: artist.msPlayed || 0,
                shuffle: artist.shuffle || 0,
                skipped: artist.skipped || 0
            }))
        : [];

    const container = document.querySelector("main .top-artists.card");
    if (container) {
        if (topAuthors.length === 0 && !spotifyData) {
            // Show loading state if data is still being fetched
            container.innerHTML = '<div class="loading-spinner">Loading artists...</div>';
        } else {
            container.innerHTML = ejs.analyzer_overview_topAuthors({ topAuthors, totalHours });
        }
    }
}

function refresh_top_albums() {
    let topAlbums = (spotifyData?.albums)
        ? spotifyData.albums.sort((a, b) => (b.count || 0) - (a.count || 0))
            .filter(album => album.name)
            // .slice(0, 10)
            .map(album => ({
                name: album.name || 'Unknown',
                artist: album.author || 'Unknown Artist',
                plays: album.count || 0,
                msPlayed: album.msPlayed || 0,
                shuffle: album.shuffle || 0,
                skipped: album.skipped || 0
            }))
        : [];

    const container = document.querySelector("main .top-albums.card");
    if (container) {
        if (topAlbums.length === 0 && !spotifyData) {
            container.innerHTML = '<div class="loading-spinner">Loading albums...</div>';
        } else {
            container.innerHTML = ejs.analyzer_overview_topAlbums({ topAlbums });
        }
    }
}

function refresh_top_songs() {
    let topSongs = (spotifyData?.songs)
        ? spotifyData.songs.sort((a, b) => (b.count || 0) - (a.count || 0))
            .filter(song => song.name)
            // .slice(0, 10)
            .map(song => ({
                name: song.name || 'Unknown',
                artist: song.author || 'Unknown Artist',
                plays: song.count || 0,
                trackId: song.id || null,
                genre: song.genre || null,
                msPlayed: song.msPlayed || 0,
                shuffle: song.shuffle || 0,
                skipped: song.skipped || 0
            }))
        : [];

    const container = document.querySelector("main .top-songs.card");
    if (container) {
        if (topSongs.length === 0 && !spotifyData) {
            container.innerHTML = '<div class="loading-spinner">Loading songs...</div>';
        } else {
            container.innerHTML = ejs.analyzer_overview_topSongs({ topSongs });
        }
    }
}

function refresh_columns() {
    refresh_top_authors();
    refresh_top_albums();
    refresh_top_songs();
}

// -------- Filtering and deleting songs --------

//removedElements is a Set!
function songsFilters(songs, dateStart = 0, dateEnd = 100000000000000, removedElements = null) {

    let songList = songs;
    let list = [];
    for (const song of songList) {
        //If song is in removed elements, skip it
        if (removedElements?.has(song.name) || removedElements?.has(song.author) || removedElements?.has(song.album)) {
            continue;
        }

        let filteredTsStats = song.tsStats.filter(t => t.ts <= dateEnd && t.ts >= dateStart);
        if (filteredTsStats.length > 0) {
            // Create a shallow copy to preserve original song properties like genre, author, etc.
            let s = { ...song };
            s.count = filteredTsStats.length;
            s.msPlayed = filteredTsStats.reduce(((a, b) => a + b.ms), 0);
            s.skipped = filteredTsStats.filter(t => t.skipped).length;
            s.shuffle = filteredTsStats.filter(t => t.shuffle).length;
            s.tsStats = filteredTsStats;

            if (s.count > 0) {
                list.push(s);
            }

        }
    }
    return list;
}

function reanalyzeAlbum(songs) {
    const albumMap = new Map();
    for (const s of songs) {
        let album = albumMap.get(s.album);
        if (!album) {
            album = { name: s.album, author: s.author, msPlayed: 0, count: 0, skipped: 0, shuffle: 0 };
            albumMap.set(s.album, album);
        }
        album.count += s.count;
        album.msPlayed += s.msPlayed;
        album.skipped += s.skipped;
        album.shuffle += s.shuffle;
    };
    return Array.from(albumMap.values());
}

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

function totalHoursListened(authors) {
    let totalMs = 0;
    authors.forEach(a => {
        totalMs += a.msPlayed;
    });
    const hours = totalMs / 3600000;
    return Math.round(hours);
}

function filter_and_delete(startDate = 0, endDate = undefined, itemsToDelete = undefined) {
    if (!spotifyData?.songs) {
        console.log("No spotify data songs to filter.");
        return;
    };

    // If endDate is not provided, use a very large number to include all future dates.
    const effectiveEndDate = endDate ?? 100000000000000;

    console.log("Filtering from: ", spotifyOriginalData.songs.length, " songs");
    // Use spotifyOriginalData as the source of truth for filtering
    spotifyData.songs = songsFilters(spotifyOriginalData.songs, startDate, effectiveEndDate, itemsToDelete);
    spotifyData.authors = reanalyzeAuthor(spotifyData.songs);
    spotifyData.albums = reanalyzeAlbum(spotifyData.songs);
    spotifyData.totalHours = totalHoursListened(spotifyData.authors);
}