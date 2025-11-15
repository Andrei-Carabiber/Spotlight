const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const mongoose = require('mongoose')
const passport = require('passport')
const make_db_model = require('../model/userAccount')
const db_model = make_db_model();

module.exports = router;

// local/login
router.get("/", (req,res) => {

    res.format({
        'text/html' : function() {
            res.render('login')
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

router.post("/", passport.authenticate('local', {
    successRedirect : "/",
    failureRedirect : "/login",
    failureFlash : true
}));

router.get("/collections", async (req,res) => {
    try {
        const collections = await mongoose.connection.db.listCollections().toArray();
        const names = collections.map(c => c.name);
        const docs = await mongoose.connection.db.collection("users").findOne({email: "john@example.com"});
        res.json({ collections: names, docs:docs });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})