const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const make_db_model = require('../model/userAccount');
const db_model = make_db_model();

module.exports = router;

// local/register
router.get("/", function(req,res) {

    res.format({
        'text/html' : function() {
            res.render('register', {
                error: null,
                name: '',
                email: ''
            })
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


router.post("/", async function(req,res) {
    try {
        const { name, email, password } = req.body;
        let error;

        // 1. Name validation
        const nameRegex = /^[a-zA-Z]+$/;
        if (name.length > 24) {
            error = "Name cannot be longer than 24 characters.";
        } else if (!nameRegex.test(name)) {
            error = "Name can only contain letters and no spaces.";
        }

        // 2. Password validation
        if (!error && password.length < 8) {
            error = "Password must have at least 8 characters";
        } else if (!error && password === password.toLowerCase()) {
            error = "Password must have at least one uppercase character";
        } else if (!error && password === password.toUpperCase()) {
            error = "Password must have at least one lowercase character";
        }

        // 3. Check if user already exists
        if (!error) {
            const existingUser = await db_model.getUserByEmail(email);
            if (existingUser) {
                error = "An account with this email already exists.";
            }
        }

        // If there's any error, render the form again with the message
        if (error) {
            return res.render('register', { error: error, name: name, email: email });
        }

        // 4. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Create the new user in the database
        await db_model.createUser(name, email, hashedPassword)

        // 6. Add flash message and redirect to the login page on success
        req.flash('success_msg', 'Registration successful! You can now log in.');
        res.redirect('/login');

    } catch (e) {
        console.error("Registration error:", e);
        // On a server error, redirect back to register with a generic error
        res.render('register', { 
            error: "Something went wrong. Please try again.",
            name: req.body.name,
            email: req.body.email
        });
    }
});