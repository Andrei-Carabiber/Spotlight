const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
module.exports = router;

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

