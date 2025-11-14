const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
module.exports = router;
const mongoose = require('mongoose')

// local/login
router.get("/", function(req,res) {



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

router.get("/collections", async function(req,res) {
    try {
        const collections = await mongoose.connection.db.listCollections().toArray();
        const names = collections.map(c => c.name);
        const docs = await mongoose.connection.db.collection("users").findOne({email: "john@example.com"});
        res.json({ collections: names, docs:docs });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})