const fetch = require("node-fetch");

// We don't need to call dotenv.config() here if it's already called
// at the start of app.js and worker.js

let spotifyToken = null;
let spotifyExpiration = 0;

/**
 * Fetches a Spotify API token, caching it until it expires.
 * This function can be safely called from multiple processes (app, worker)
 * as each will manage its own token cache.
 */
async function getSpotifyToken() {
    try {
        const expired = Date.now() >= spotifyExpiration;

        if (spotifyToken && !expired) {
            return spotifyToken;
        }

        const clientId = process.env.SPOTIFY_CLIENT_ID;
        const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
        const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

        const res = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
            body: "grant_type=client_credentials",
        });

        const data = await res.json();
        spotifyToken = data.access_token;
        spotifyExpiration = Date.now() + data.expires_in * 1000 - 10000; // 10-second buffer
        return spotifyToken;
    } catch (error) {
        console.error("Error while fetching Spotify token:", error);
        return null; // Return null on failure
    }
}

module.exports = { getSpotifyToken };