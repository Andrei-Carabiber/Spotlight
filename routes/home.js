const express = require('express');
const router = express.Router();

const Data = require("../model/dataSchema");


router.get('/', async(req, res) => {

    try {
        if (req.user) {
        const dataID = req.user.data;
        const data = await Data.findById(dataID);
        const processed = data.processed.finished;

        res.render('index', { user: req.user , processed: processed});
        }
        //not logged in
        else {
            res.render('index', { user: req.user , processed: false});
        }

    }

    //User not logged in
    catch (err) {
        console.log(err);
        res.render('index', { user: req.user , processed: false});
    }
    
});



module.exports = router;