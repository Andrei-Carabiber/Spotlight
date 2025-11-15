const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    // Passport attaches the logged-in user to req.user.
    // If req.user is undefined, it means no one is logged in.
    // We pass req.user to the template, which will be `undefined` if not logged in.
    res.render('index', { user: req.user });
});



module.exports = router;