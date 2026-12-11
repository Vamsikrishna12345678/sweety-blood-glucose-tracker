const pool = require("../config/db");
const { validateReportDate } = require("../utils/validation");

const getDailyReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Date is required."
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format."
            });
        }

        const parsedDate = new Date(date);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                message: "Invalid date."
            });
        }

        const summary = await pool.query(
            `SELECT
                MAX(value) AS highest,
                MIN(value) AS lowest,
                ROUND(AVG(value), 1)::FLOAT AS average,
                COUNT(*)::INTEGER AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2`,
            [userId, date]
        );

        const readings = await pool.query(
            `SELECT id, reading_date, slot, value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY CASE slot
                WHEN 'Morning (fasting)' THEN 1
                WHEN 'After breakfast' THEN 2
                WHEN 'After lunch' THEN 3
                WHEN 'After dinner' THEN 4
             END`,
            [userId, date]
        );

        return res.status(200).json({
            report_type: "daily",
            date: date,
            summary: summary.rows[0],
            readings: readings.rows,
            message: readings.rows.length === 0
                ? "No readings found for this date."
                : "Daily report generated successfully."
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getMonthToDateReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { date } = req.query;

        const error = validateReportDate(date);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const result = await pool.query(
            `SELECT
                MAX(value) AS highest,
                MIN(value) AS lowest,
                ROUND(AVG(value), 1)::FLOAT AS average,
                COUNT(*)::INTEGER AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date BETWEEN
                 DATE_TRUNC('month', $2::DATE::TIMESTAMP)::DATE
                 AND $2::DATE`,
            [userId, date]
        );

        const startDate = date.slice(0, 7) + "-01";

        return res.status(200).json({
            report_type: "month-to-date",
            start_date: startDate,
            end_date: date,
            summary: result.rows[0],
            message: result.rows[0].total_readings === 0
                ? "No readings found for this period."
                : "Month-to-date report generated successfully."
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getPreviousMonthReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { date } = req.query;

        const error = validateReportDate(date);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const dates = await pool.query(
            `SELECT
                (
                    DATE_TRUNC('month', $1::DATE::TIMESTAMP)
                    - INTERVAL '1 month'
                )::DATE AS start_date,

                (
                    DATE_TRUNC('month', $1::DATE::TIMESTAMP)
                    - INTERVAL '1 day'
                )::DATE AS end_date`,
            [date]
        );

        const { start_date, end_date } = dates.rows[0];

        const result = await pool.query(
            `SELECT
                MAX(value) AS highest,
                MIN(value) AS lowest,
                ROUND(AVG(value), 1)::FLOAT AS average,
                COUNT(*)::INTEGER AS total_readings
             FROM readings
             WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3`,
            [userId, start_date, end_date]
        );

        return res.status(200).json({
            report_type: "previous-month",
            start_date: start_date,
            end_date: end_date,
            summary: result.rows[0],
            message: result.rows[0].total_readings === 0
                ? "No readings found for this period."
                : "Previous month report generated successfully."
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};
module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport
};