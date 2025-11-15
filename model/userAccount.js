const User = require("./userScheme");
const fs = require('fs-extra');
const path = require('path');


let db = function () {

    async function createUser(name, email, password, data){
        const user = await User.create({
            name: name,
            email: email,
            password: password,
            data: data
        })
        return user;
    }

    async function addUser(user){
        await user.save();
        console.log(user);
    }

    async function getUser(email) {
        try {
            const user = await User.findOne({ email: email });
            return user;
        } catch (error) {
            console.error(`Error getting user ${email} : `, error);
            throw error;
        }
    }

    async function deleteUser(email) {
        try {
            const result = await User.deleteOne({ email: email });
            return result;  
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
    }


    return {
        createUser,
        addUser,
        getUser,
        deleteUser
    };
};



module.exports = db;