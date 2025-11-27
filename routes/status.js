const Data = require("../model/dataSchema");
const express = require('express');
const router = express.Router();

module.exports = router;


router.get("/", async (req, res) => {
    if (!req.user || !req.user.data) {
        return res.status(401).json({ message: "Not authenticated or no data available." });
    }

    try {
        //console.log("Trying to fetch data from database")
        const data = await Data.findById(req.user.data, 'processed');
        //console.log("Fetched data from database");
        if (!data) {
            return res.status(404).json({ message: "Data not found." });
        }

        res.status(200).json(data.processed);

    } catch (err) {
        console.error("Error fetching analysis status:", err);
        res.status(500).json({ message: "Internal server error." });
    }
});