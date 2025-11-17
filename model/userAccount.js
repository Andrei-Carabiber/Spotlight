const User = require("./userScheme");
const Data = require("./dataSchema"); // Import the Data model

let db = function () {

    /**
     * Creates a new user and saves it to the 'users' collection.
     * The 'data' field is initially null and can be linked later.
     */
    async function createUser(name, email, password){
        const user = await User.create({
            name: name,
            email: email,
            password: password
            // data is omitted, it will be null by default
        })
        const data = createEmptyData(user._id);

        user.data = data._id;
        await user.save();
        
        
        return user;
    }

    async function addUser(user){
        await user.save();
        console.log(user);
    }

    /**
     * Creates a new data document in the 'data' collection.
     */
    async function createEmptyData(ownerId) {
        const newData = await Data.create({
            ownerId: ownerId
        });
        return newData;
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


    return {
        createUser,
        addUser,
        createData,
        getUserByEmail,
        deleteUserByEmail,
        getUserByID,
        deleteUserByID
    };
};



module.exports = db;