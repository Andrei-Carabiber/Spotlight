const express = require("express");
const router = express.Router();
const User = require("../model/userSchema");
const Data = require("../model/dataSchema");
const multer = require("multer");

const storage = multer.memoryStorage();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 } // 4MB
});


router.get("/", async (req, res) => {

    try {

        const data = await Data.findById(req.user.data);

        res.format({
            'text/html': () => res.render('/share/share1', { user: req.user, data: data }),
            'default': () => res.status(4044).send('Not existing')
        });

    } catch (err) {
        console.error("Error loading analyzer:", err);
    }

});



module.exports = router;
