const express = require('express');
const router = express.Router();
const User = require('../model/userScheme')

module.exports = router;

router.get('/genre', async (req, res, next) => {
    try {

        req.logout(function(err) {
            if (err) {
                return next(err);
            }
            res.redirect('/');
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});