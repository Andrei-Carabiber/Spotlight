const express = require('express');
const router = express.Router();

module.exports = router;

router.delete("/", (req, res, next) => {
    req.logout(function(err) {
    if (err) { 
      return next(err); 
    }
    res.redirect('/');
})
})