const express = require('express');
const GlobalStats = require('../model/globalStatsSchema');
const router = express.Router();

router.get("/", async (req,res) => {
    try {
        const stats = await GlobalStats.findOne({ latest: true }).lean();
        if (!stats) {
            return res.status(404).json({ error: 'Global statistics not found.' });
        }

        res.status(200).json({stats});
    } catch (err) {
        console.error("Error fetching global stats:", err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

module.exports = router;