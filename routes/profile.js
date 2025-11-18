const express = require("express");
const router = express.Router();
const User = require("../model/userScheme");
const Data = require("../model/dataSchema");

router.get("/", (req, res) => {

    res.format({
        'text/html': function () {
            res.render('profile')
        },
        'application/json': function () {
            res.status(200).end();
        },
        'default': function () {
            res.status(406).send(
                'Not Acceptable')

        }
    })
});

router.delete('/', async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) return res.status(404).send("User not found");

        if (user.data) {
            await Data.findByIdAndDelete(user.data);
        }

        await User.findByIdAndDelete(userId);

        req.logout(function (err) {
            if (err) {
                console.error(err);
                return res.status(500).send("Logout failed");
            }
            return res.redirect("/");
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});

module.exports = router;
