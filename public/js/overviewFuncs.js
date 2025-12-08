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
                hours: (artist.msPlayed / 3600000) || 0
            }))
        : [];

    const container = document.querySelector("main .top-artists.card");
    if (container) {

        container.innerHTML = ejs.analyzer_overview_topAuthors({ topAuthors, totalHours });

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
                plays: album.count || 0
            }))
        : [];

    const container = document.querySelector("main .top-albums.card");
    if (container) {

        container.innerHTML = ejs.analyzer_overview_topAlbums({ topAlbums });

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
                trackId: song.id || null
            }))
        : [];

    const container = document.querySelector("main .top-songs.card");
    if (container) {

        container.innerHTML = ejs.analyzer_overview_topSongs({ topSongs });

    }
}

function refresh_columns() {
    refresh_top_authors();
    refresh_top_albums();
    refresh_top_songs();
}