const express = require("express");
const router = express.Router();
const User = require("../model/userScheme");
const Data = require("../model/dataSchema");

router.delete('/', async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) return res.status(404).send("User not found");

        if (user.data) {
            await Data.findByIdAndDelete(user.data);
        }

        await User.findByIdAndDelete(userId);

        // destroy session, then redirect
        req.session.destroy(() => {
            res.clearCookie("connect.sid");
            return res.redirect("/");
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});

module.exports = router;
