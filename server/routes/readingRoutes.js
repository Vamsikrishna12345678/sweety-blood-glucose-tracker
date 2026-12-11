const express = require("express");

const {
    createReading,
    getAllReadings,
    getReadingById,
    updateReading,
    deleteReading
} = require("../controllers/readingController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);

router.post("/", createReading);

router.get("/", getAllReadings);

router.get("/:id", getReadingById);

router.put("/:id", updateReading);

router.delete("/:id", deleteReading);

module.exports = router;