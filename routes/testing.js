const express = require('express');
const router = express.Router();
module.exports = router;

router.get("/", function(req,res) {

    res.format({
        'text/html' : function() {
            res.render('testing', {obj: "test"})
        },
        'application/json' : function () {
            res.json({obj: "test"})
        },
        'default' : function() {
            res.status(406).send(
                'Not Acceptable')

        }
    })
});