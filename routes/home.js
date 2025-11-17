const express = require('express');
const router = express.Router();

const Data = require("../model/dataSchema");


router.get('/', async(req, res) => {

    try {
        const dataID = req.user.data;
        const data = await Data.findById(dataID);
        const processed = data.processed;

        console.log("Processed:", processed)

        res.render('index', { user: req.user , processed: processed});
    }

    //User not logged in
    catch (err) {
        console.log(err);
        res.render('index', { user: req.user , processed: false});
    }
    
});



module.exports = router;