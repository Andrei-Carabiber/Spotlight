const express = require("express");
const router = express.Router();
const User = require("../model/userScheme");
const Data = require("../model/dataSchema");
const multer = require("multer");

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get("/", (req, res) => {

    res.format({
        'text/html': function () {
            res.render('profile', {user : req.user})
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

router.post("/changeUsername", async (req, res) => {
    try {
        const { newUsername } = req.body;
        const userId = req.user._id;

        await User.findByIdAndUpdate(userId, { name: newUsername });

        res.redirect('/profile');
    } catch (err) {
        console.error("Error changing username:", err);
        res.status(500).send("Internal server error");
    }
});

router.post("/changePfp", upload.single("newPfp"), async (req, res) => {
    try {
        const userId = req.user._id; // however you get logged-in user

        if (!req.file) {
            return res.status(400).send("No file uploaded");
        }

        const { originalname, mimetype, buffer } = req.file;

        await User.findByIdAndUpdate(userId, {
            profilepicture: {
                name: originalname,
                data: buffer,
                contentType: mimetype
            }
        });

        res.redirect("/profile");

    } catch (err) {
        console.error("Error updating profile picture:", err);
        res.status(500).send("Internal server error");
    }
});

router.delete('/delAccount', async (req, res) => {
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

router.delete('/delData', async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) return res.status(404).send("User not found");

        if (user.data) {
            await Data.findByIdAndDelete(user.data);
        }
        if (!user.data) {
            return res.status(404).send("No data associated with this user.");
        }

        //Generate new empty data and link
        const newData = new Data({
                    ownerId: user._id, // Mongoose automatically generates the _id here
                    processed: false,
                });
        
        // Ling data to user
        await User.findByIdAndUpdate(user._id, {data : newData._id})
        
        //save both to database
        newData.save()
        

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send("Internal server error");
    }
});

module.exports = router;
