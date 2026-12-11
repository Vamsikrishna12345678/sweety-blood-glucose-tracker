const pool = require("../config/db");

const { validateReading } = require("../utils/validation");

const createReading = async (req, res) => {
    try {
        const userId = req.user.userId;

        const { reading_date, slot, value } = req.body;

        // Validate input
        const error = validateReading(
            reading_date,
            slot,
            value
        );

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        // Insert reading
        const result = await pool.query(
            `INSERT INTO readings
            (user_id, reading_date, slot, value)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [userId, reading_date, slot, value]
        );

        return res.status(201).json({
            message: "Reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {

        // Duplicate reading
        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this date and slot."
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const getAllReadings = async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await pool.query(
            `SELECT * FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, id DESC`,
            [userId]
        );

        return res.status(200).json({
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};
const getReadingById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 ||
            id > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID."
            });
        }

        const result = await pool.query(
            `SELECT * FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const updateReading = async (req, res) => {
    try {
        const userId = req.user.userId;
        const id = Number(req.params.id);

        const { reading_date, slot, value } = req.body;

        if (!Number.isInteger(id) || id <= 0 ||
            id > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID."
            });
        }

        const error = validateReading(
            reading_date,
            slot,
            value
        );

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 slot = $2,
                 value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [reading_date, slot, value, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this date and slot."
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

const deleteReading = async (req, res) => {
    try {
        const userId = req.user.userId;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 ||
            id > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID."
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully."
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};
module.exports = {
    createReading,
    getAllReadings,
    getReadingById,
    updateReading,
    deleteReading
};