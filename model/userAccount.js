const User = require("./userScheme");
const fs = require('fs-extra');
const path = require('path');


let db = function () {

    function createUser(){

    }

    function addUser(){

    }

    //Returns an obj with the fields of user
    function getUser(email){

    }

    function deleteUser(email){

    }



    return {
        createUser,
        addUser,
        getUser,
        deleteUser
    };
};



module.exports = db;