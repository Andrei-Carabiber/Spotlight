const User = require("./userSchema");
const Data = require("./dataSchema"); // Import the Data model

// Simple in-memory cache for songs
const songsCache = new Map();
const CACHE_TTL = 1000 * 60 * 60 * 3; // 3 hours

let db = function () {

    /**
     * Creates a new user and saves it to the 'users' collection.
     * The 'data' field is initially null and can be linked later.
     */
    async function createUser(name, email, password) {
        // new User
        const user = new User({
            name: name,
            email: email,
            password: password
        });

        // new Data
        const data = new Data({
            ownerId: user._id,
            processed: { 
                finished: false, 
                percent: 0, 
                message: 'Analyzing not initialized' 
            },
        });

        // Ling data to user
        user.data = data._id;

        //save both to database
        await Promise.all([user.save(), data.save()]);

        return user;
    }


    async function getUserByEmail(email) {
        try {
            const user = await User.findOne({ email: email });
            return user;
        } catch (error) {
            console.error(`Error getting user with email : ${email} : `, error);
            throw error;
        }
    }

    async function getUserByID(id) {
        try {
            // Use findById to query by the document's unique _id
            const user = await User.findById(id);
            return user;
        } catch (error) {
            console.error(`Error getting user with id : ${id} : `, error);
            throw error;
        }
    }

    async function deleteUserByEmail(email) {
        try {
            const result = await User.deleteOne({ email: email });
            return result;
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
    }

    async function deleteUserByID(id) {
        try {
            // Use findByIdAndDelete for consistency
            const result = await User.findByIdAndDelete(id);
            return result;
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
    }

    async function getUserDataById(id) {
        try {
            // Optimization: Fetch user, then fetch data parts separately to utilize songs cache
            const user = await User.findById(id).lean();
            if (!user || !user.data) return null;

            const dataDoc = await Data.findById(user.data).select('-songs').lean();
            if (!dataDoc) return null;

            dataDoc.songs = await getSongsByDataID(user.data);
            return dataDoc;
        } catch (error) {
            console.error("Error getting user data:", error);
            throw error;
        }
    }

    async function getUserDataByEmail(email) {
        try {
            const user = await User.findOne({ email: email }).populate('data');
            if (!user) return null;
            return user.data;
        } catch (error) {
            console.error("Error getting user data:", error);
            throw error;
        }
    }

    async function deleteCache(id) {
        songsCache.delete(id.toString());
        console.log("Cache cleared");
    }

    async function getSongsByDataID(id) {
        const key = id.toString();
        const now = Date.now();

        // Check Cache
        if (songsCache.has(key)) {
            const cached = songsCache.get(key);
            if (now - cached.timestamp < CACHE_TTL) {
                return cached.songs;
            }
        }

    try {
        // Fetch only the songs field from Data collection using the data ID
        const data = await Data.findById(id).select('songs').lean();
        const songs = data ? data.songs : [];

        // Update Cache
        songsCache.set(key, { timestamp: now, songs: songs });
        return songs;
    } catch (error) {
        console.error("Error getting songs by user ID:", error);
        throw error;
    }
}


    return {
        createUser,
        getUserByEmail,
        deleteUserByEmail,
        getUserByID,
        deleteUserByID,
        getUserDataById,
        getUserDataByEmail,
        getSongsByDataID,
        deleteCache
    };
};

module.exports = db;