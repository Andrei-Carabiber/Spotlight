const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
module.exports = router;

// local/register
router.get("/", function(req,res) {

    res.format({
        'text/html' : function() {
            res.render('register')
        },
        'application/json' : function () {
            res.status(200).end();
        },
        'default' : function() {
            res.status(406).send(
                'Not Acceptable')

        }
    })
});


router.post("/", function(req,res) {
    let email = req.body.email;
    let password = req.body.password;
    let error;
    let message

    if (password.length < 7) {
        error = "Password must have at least 8 characters"
    } else if (password === password.toLowerCase()) {
        error = "Password must have at least one uppercase character"
    } else if (password === password.toUpperCase()) {
        error = "Password must have at least one lowercase character"
    }

    if (error) {
        res.format({
        'text/html' : function() {
            res.render('register', {error: error})
        },
        'application/json' : function () {
            res.status(400).json({error: error});
        },
        'default' : function() {
            res.status(406).send(
                'Not Acceptable')

        }
    })
    }

    //Password is alright
    else {
        
        //TODO: Check if user is already in database

        //TODO: Add user to database with hashed password

        message = "successful";

        res.format({
        'text/html' : function() {
            //TODO: or redirect to Successful page
            res.render('successful')
        },
        'application/json' : function () {
            res.status(200).json({message: message}).end();
        },
        'default' : function() {
            res.status(406).send(
                'Not Acceptable')

        }
    })
    }


})