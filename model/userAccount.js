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

    function getUserById(id){
        
    }

    return {
        createUser,
        addUser,
        getUserById
    };
};



module.exports = db;