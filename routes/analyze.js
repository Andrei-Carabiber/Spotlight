const express = require('express');
const router = express.Router();
const analyzer = require(".,/models/analyzer")();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', (req, res) => {
    
});



module.exports = router;