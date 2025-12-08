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
        const user = await User.findById(req.user._id);
        let latestData = null;

        if (user.data) {
            latestData = await Data.findById(user.data).select("dataName last_processed processed");
        }
        res.format({
            'text/html': () => {
                res.render('profile', { user: user, data : latestData });
            },
            'application/json': () => res.status(200).end(),
            'default': () => res.status(406).send('Not Acceptable')
        });
    } catch (err) {
        console.error("Error loading profile:", err);
        res.status(500).send("Internal server error");
    }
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

router.post("/changePfp", (req, res, next) => {
    upload.single("newPfp")(req, res, function (err) {
        if (err && err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).send("File too large");
        }
        next(err);
    });
}, async (req, res) => {
    try {
        const userId = req.user._id;

        if (!req.file) return res.status(400).send("No file uploaded");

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


router.delete("/deletePfp", async (req, res) => {
    try {
        if (!req.user) return res.status(401).send("Unauthorized");

        req.user.profilepicture = null; 
        await req.user.save();

        res.redirect("/profile");

    } catch (err) {
        console.error(err);
        res.status(500).send("Error deleting profile picture");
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
                    processed: {
                        finished: false, 
                        percent: 0, 
                        message: 'Analyzing not initialized'},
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

router.get("/pfp/:id", async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user || !user.profilepicture || !user.profilepicture.data) {
            return res.status(404).send("No profile picture found");
        }

        res.set("Content-Type", user.profilepicture.contentType);
        res.send(user.profilepicture.data);
    } catch (err) {
        console.error("Error fetching profile picture:", err);
        res.status(500).send("Internal server error");
    }
});


module.exports = router;
