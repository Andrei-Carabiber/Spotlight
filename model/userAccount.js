const User = require("./userScheme");
const fs = require('fs-extra');
const path = require('path');


let db = function () {

    async function createUser(){
        const user = await User.create({
            name: this.name,
            email: this.email,
            password: this.password,
            songsdata: null,
            authorsdata: null,
            albumsdata: null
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
            console.error("Error getting user:", error);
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