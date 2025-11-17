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
            const user = await User.findOne({ id: id });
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
            const result = await User.deleteOne({ id: id });
            return result;  
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
    }


    return {
        createUser,
        addUser,
        getUserByEmail,
        deleteUserByEmail,
        getUserByID,
        deleteUserByID
    };
};



module.exports = db;