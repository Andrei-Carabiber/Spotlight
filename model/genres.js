const Genre = require("./genreSchema")


/**
 * Extracts unique artists and one of their song IDs from a list of song objects.
 * @param {Array<Object>} songs - Array of song objects from your database.
 * @returns {Object} An object mapping artist name to one of their song IDs: { artistName: songId }.
 */
function getUniqueArtists(songs) {
    const artists = {}; // artist name -> one of their song_ids
    songs.forEach(s => {
        // The song object has an 'author' (artist name) and 'id' (track id)
        if (s.author && s.id && !artists[s.author]) {
            artists[s.author] = s.id;
        }
    });
    console.log(`[genres.js] Found ${Object.keys(artists).length} unique artists in the provided songs.`);
    return artists;
}

/**
 * Filters a list of artists to find those not already in the database.
 * @param {Object} artists - An object mapping artist names to song IDs.
 * @returns {Promise<Object>} A promise that resolves to an object of new artists not in the DB.
 */
async function findNewArtists(artists) {
    const artistNames = Object.keys(artists);
    // Find all artists in the database that are in our current list of songs.
    const existingGenres = await Genre.find({ artistName: { $in: artistNames } }).select('artistName').lean();

    // Create a set of names that are already in the DB for fast filtering.
    const existingArtistSet = new Set(existingGenres.map(g => g.artistName));

    const newArtists = Object.fromEntries(
        Object.entries(artists).filter(([artistName]) => !existingArtistSet.has(artistName))
    );

    console.log(`[genres.js] Found ${Object.keys(newArtists).length} new artists not in the database.`);
    return newArtists;
}

/**
 * Fetches genres for new artists from Spotify and updates the database.
 * This function implements the following logic:
 * 1. Get unique artists and a sample song ID for each from your song list.
 * 2. Filter out artists whose genres are already in the database.
 * 3. In batches, use the song IDs to fetch full track details from Spotify to get the Artist IDs.
 * 4. In batches, use the Artist IDs to fetch artist details from Spotify to get their genres.
 * 5. Save the new { artistName: genre } pairs to the database.
 * @param {Array<Object>} songs - Array of song objects from your database.
 * @param {string} spotify_Token - Spotify API access token.
 * @returns {Promise<void>}
 */
async function getArtistGenres(songs, spotify_Token) {
    try {
        console.log("[genres.js] Starting getArtistGenres process...");
        const allArtistsWithSongId = getUniqueArtists(songs);
        const newArtistsWithSongId = await findNewArtists(allArtistsWithSongId);
        const newArtistNames = Object.keys(newArtistsWithSongId);

        if (newArtistNames.length === 0) {
            console.log("No new artists to fetch genres for.");
            return;
        }

        // Step 1: Get Artist IDs from Track IDs
        const artistNameToId = {};
        const trackIds = Object.values(newArtistsWithSongId);
        const batchSize = 50;
        console.log(`[genres.js] Step 1: Fetching artist IDs from ${trackIds.length} track IDs...`);

        // Create a reverse map from track ID to the original author name from your data.
        const trackIdToArtistName = Object.fromEntries(
            Object.entries(newArtistsWithSongId).map(([artistName, trackUri]) => [trackUri.split(':').pop(), artistName])
        );

        for (let i = 0; i < trackIds.length; i += batchSize) {
            const trackIdBatch = trackIds.slice(i, i + batchSize);

            // Extract the ID from the URI. 'spotify:track:123' -> '123'
            const cleanTrackIds = trackIdBatch.map(uri => uri.split(':').pop());

            const params = new URLSearchParams({ ids: cleanTrackIds.join(',') });
            let response = await fetch(`https://api.spotify.com/v1/tracks?${params}`, {
                headers: { 'Authorization': `Bearer ${spotify_Token}` },
            });

            // Handle Rate Limiting
            if (response.status === 429) {
                const retryAfter = parseInt(response.headers.get('Retry-After'), 10) || 1;
                console.warn(`[genres.js] Rate limited by Spotify. Waiting for ${retryAfter} seconds before retrying...`);
                await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
                i -= batchSize; // Decrement i to retry the same batch
                continue; // Skip to the next loop iteration
            }

            if (!response.ok) {
                // Try to parse error as JSON, but fall back to text if it fails
                const errorBody = await response.text().then(text => { try { return JSON.parse(text); } catch { return text; } });
                console.error('Spotify API Error (tracks):', errorBody);
                throw new Error(`Failed to fetch tracks: ${response.statusText}`);
            }

            const data = await response.json();

            data.tracks.forEach(track => {
                if (track && track.artists.length > 0) {
                    const primaryArtist = track.artists[0];
                    // Use the track ID to find the original author name.
                    const originalArtistName = trackIdToArtistName[track.id];
                    if (originalArtistName) {
                        artistNameToId[originalArtistName] = primaryArtist.id;
                    }
                }
            });
        }
        console.log(`[genres.js] Found artist IDs for ${Object.keys(artistNameToId).length} new artists.`);

        // Step 2: Get Genres from Artist IDs
        const artistIds = Object.values(artistNameToId);
        const artistIdToName = Object.fromEntries(
            Object.entries(artistNameToId).map(([name, id]) => [id, name])
        );
        console.log(`[genres.js] Step 2: Fetching genres from ${artistIds.length} artist IDs...`);
        const artistGenresToSave = [];

        for (let i = 0; i < artistIds.length; i += batchSize) {
            const artistIdBatch = artistIds.slice(i, i + batchSize);
            const params = new URLSearchParams({ ids: artistIdBatch.join(',') });
            let response = await fetch(`https://api.spotify.com/v1/artists?${params}`, {
                headers: { 'Authorization': `Bearer ${spotify_Token}` },
            });

            // Handle Rate Limiting
            if (response.status === 429) {
                const retryAfter = parseInt(response.headers.get('Retry-After'), 10) || 1;
                console.warn(`[genres.js] Rate limited by Spotify. Waiting for ${retryAfter} seconds before retrying...`);
                await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
                i -= batchSize; // Decrement i to retry the same batch
                continue; // Skip to the next loop iteration
            }

            if (!response.ok) {
                // Try to parse error as JSON, but fall back to text if it fails
                const errorBody = await response.text().then(text => { try { return JSON.parse(text); } catch { return text; } });
                console.error('Spotify API Error (artists):', errorBody);
                throw new Error(`Failed to fetch artists: ${response.statusText}`);
            }

            const data = await response.json();

            data.artists.forEach(artist => {
                const artistName = artistIdToName[artist.id];
                if (artist && artist.genres.length > 0) {
                    // Using the primary genre.
                    artistGenresToSave.push({ artistName: artistName, genre: artist.genres[0] });
                } else if (artist) {
                    artistGenresToSave.push({ artistName: artistName, genre: 'unknown' });
                }
            });
        }
        console.log(`[genres.js] Found genres for ${artistGenresToSave.length} new artists.`);

        // Step 3: Save to Database
        if (artistGenresToSave.length > 0) {
            // Insert all the new artist-genre documents into the collection.
            await Genre.insertMany(artistGenresToSave, { ordered: false }).catch(e => { if (e.code !== 11000) throw e; });
            console.log(`[genres.js] Step 3: Saved genres for ${artistGenresToSave.length} new artists to the database.`);
        }

    } catch (error) {
        console.error("Error in getArtistGenres:", error.message);
    }
}

module.exports = getArtistGenres;
