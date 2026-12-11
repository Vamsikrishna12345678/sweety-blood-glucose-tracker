const express = require("express");

const {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
} = require("../controllers/reportController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);

router.get("/daily", getDailyReport);

router.get("/month-to-date", getMonthToDateReport);

router.get("/previous-month", getPreviousMonthReport);

module.exports = router;