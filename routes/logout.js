const express = require('express');
const router = express.Router();

module.exports = router;

router.delete('/', async (req, res, next) => {
    try {
        const userId = req.user._id;


        await User.findByIdAndDelete(userId);

        req.redirect('/logout')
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