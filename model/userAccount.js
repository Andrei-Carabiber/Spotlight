const User = require("./userSchema");
const Data = require("./dataSchema"); // Import the Data model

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
            const user = await User.findById(id).populate('data');
            if (!user) return null;
            return user.data;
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

    async function getSongsByDataID(id) {
    try {
        // Fetch only the songs field from Data collection using the data ID
        const data = await Data.findById(id, { songs: 1 });
        return data ? data.songs : null;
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
        getSongsByDataID
    };
};

module.exports = db;