const JSZip = require("jszip");

module.exports = function () {

    async function getData(zipBuffer) {
        let merged = [];

        try {
            const zip = await JSZip.loadAsync(zipBuffer);
            const files = Object.keys(zip.files);

            for (const file of files) {
                if (file.endsWith(".json")) {
                    const content = await zip.files[file].async("string");
                    const data = JSON.parse(content);
                    if (Array.isArray(data)) merged.push(...data);
                }
            }

        } catch (err) {
            console.error("Error reading zip:", err);
        }

        return merged;
    }

    // Only count plays >= 30 seconds
    function validPlay(e) {
        return e.ms_played >= 30000;
    }

    function mostStreamedSongs(data) {
        const counts = {};

        data.forEach(e => {
            if (!validPlay(e)) return;

            const name = e.master_metadata_track_name;
            if (!name) return;

            counts[name] = (counts[name] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }

    function songDetail(name, data) {
        let ms = 0;
        let author = "";
        let album = "";
        let count = 0;
        let skipped = 0;
        let shuffle = 0;

        data.forEach(e => {
            if (e.master_metadata_track_name !== name) return;

            if (validPlay(e)) count++;
            ms += e.ms_played;

            author = e.master_metadata_album_artist_name || author;
            album = e.master_metadata_album_album_name || album;

            if (e.skipped) skipped++;
            if (e.shuffle) shuffle++;
        });

        return {
            name,
            author,
            album,
            count,
            minsPlayed: Math.floor(ms / 1000 / 60),
            skipped,
            shuffle
        };
    }

    function mostStreamedAlbums(data) {
        const counts = {};

        data.forEach(e => {
            if (!validPlay(e)) return;

            const album = e.master_metadata_album_album_name;
            if (!album) return;

            counts[album] = (counts[album] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }

    function albumDetail(name, data) {
        let ms = 0;
        let author = "";
        let count = 0;
        let skipped = 0;
        let shuffle = 0;

        data.forEach(e => {
            if (e.master_metadata_album_album_name !== name) return;

            if (validPlay(e)) count++;
            ms += e.ms_played;

            author = e.master_metadata_album_artist_name || author;

            if (e.skipped) skipped++;
            if (e.shuffle) shuffle++;
        });

        return {
            name,
            author,
            count,
            minsPlayed: Math.floor(ms / 1000 / 60),
            skipped,
            shuffle
        };
    }

    function mostStreamedAuthors(data) {
        const counts = {};

        data.forEach(e => {
            if (!validPlay(e)) return;

            const artist = e.master_metadata_album_artist_name;
            if (!artist) return;

            counts[artist] = (counts[artist] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count);
    }

    function authorDetail(name, data) {
        let ms = 0;
        let count = 0;
        let skipped = 0;
        let shuffle = 0;

        data.forEach(e => {
            if (e.master_metadata_album_artist_name !== name) return;

            if (validPlay(e)) count++;
            ms += e.ms_played;

            if (e.skipped) skipped++;
            if (e.shuffle) shuffle++;
        });

        return {
            name,
            count,
            minsPlayed: Math.floor(ms / 1000 / 60),
            skipped,
            shuffle
        };
    }

    function totalHoursListened(data) {
        let totalMs = 0;

        data.forEach(e => totalMs += e.ms_played || 0);

        return Math.round(totalMs / 1000 / 60 / 60);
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
