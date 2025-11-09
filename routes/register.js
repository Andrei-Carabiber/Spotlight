const express = require('express');
const router = express.Router();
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