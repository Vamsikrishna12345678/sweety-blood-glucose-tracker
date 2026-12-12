const bcrypt = require("bcrypt");
const pool = require("../config/db");

const demoUser = {
    name: "Sweety Demo User",
    email: "demo@sweety.com",
    password: "Sweety@123"
};


// Get today's date in IST

const getTodayDate = () => {

    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

};


// Get a date relative to today

const getDateBefore = (days) => {

    const date = new Date(getTodayDate());

    date.setUTCDate(date.getUTCDate() - days);

    return date.toISOString().slice(0, 10);

};


// Get a specific date in the previous month

const getPreviousMonthDate = (day) => {

    const date = new Date(getTodayDate());

    date.setUTCDate(1);

    date.setUTCMonth(date.getUTCMonth() - 1);

    date.setUTCDate(day);

    return date.toISOString().slice(0, 10);

};


// Sample glucose readings

const sampleReadings = [

    // Today's readings

    [getDateBefore(0), "Morning (fasting)", 110],
    [getDateBefore(0), "After breakfast", 145],
    [getDateBefore(0), "After lunch", 160],
    [getDateBefore(0), "After dinner", 130],

    // Yesterday's readings

    [getDateBefore(1), "Morning (fasting)", 105],
    [getDateBefore(1), "After breakfast", 138],
    [getDateBefore(1), "After lunch", 155],
    [getDateBefore(1), "After dinner", 125],

    // Recent readings

    [getDateBefore(2), "Morning (fasting)", 115],
    [getDateBefore(2), "After lunch", 170],

    [getDateBefore(3), "Morning (fasting)", 108],
    [getDateBefore(3), "After dinner", 135],

    [getDateBefore(5), "Morning (fasting)", 100],
    [getDateBefore(5), "After breakfast", 140],

    [getDateBefore(7), "Morning (fasting)", 112],
    [getDateBefore(7), "After lunch", 165],

    // Previous month readings

    [getPreviousMonthDate(5), "Morning (fasting)", 102],
    [getPreviousMonthDate(5), "After breakfast", 142],

    [getPreviousMonthDate(10), "Morning (fasting)", 108],
    [getPreviousMonthDate(10), "After lunch", 158],

    [getPreviousMonthDate(15), "Morning (fasting)", 115],
    [getPreviousMonthDate(15), "After dinner", 132],

    [getPreviousMonthDate(20), "Morning (fasting)", 105],
    [getPreviousMonthDate(20), "After lunch", 150],

    [getPreviousMonthDate(25), "Morning (fasting)", 110],
    [getPreviousMonthDate(25), "After dinner", 128]

];


// Main seed function

const seedDatabase = async () => {

    let client;

    try {

        client = await pool.connect();

        // Verify the target database

        const database = await client.query(
            "SELECT current_database()"
        );

        if (
            process.env.NODE_ENV === "test" ||
            database.rows[0].current_database !== "sweety_db"
        ) {
            throw new Error(
                "Seeding is only allowed in sweety_db."
            );
        }

        await client.query("BEGIN");

        // Hash demo password

        const hashedPassword = await bcrypt.hash(
            demoUser.password,
            10
        );

        // Create demo user if not already present

        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING
             RETURNING id`,
            [
                demoUser.name,
                demoUser.email,
                hashedPassword
            ]
        );

        let userId;

        if (userResult.rows.length > 0) {

            userId = userResult.rows[0].id;

            console.log("Demo user created successfully.");

        } else {

            const existingUser = await client.query(
                `SELECT id, password_hash
                 FROM users WHERE email = $1`,
                [demoUser.email]
            );

            const passwordMatches = await bcrypt.compare(
                demoUser.password,
                existingUser.rows[0].password_hash
            );

            if (!passwordMatches) {
                throw new Error(
                    "Demo email exists with a different password."
                );
            }

            userId = existingUser.rows[0].id;

            console.log("Demo user already exists.");

        }

        // Insert sample readings

        let insertedCount = 0;

        for (const [date, slot, value] of sampleReadings) {

            const result = await client.query(
                `INSERT INTO readings
                 (user_id, reading_date, slot, value)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT
                 (user_id, reading_date, slot)
                 DO NOTHING`,
                [userId, date, slot, value]
            );

            insertedCount += result.rowCount;

        }

        await client.query("COMMIT");

        console.log("==============================");
        console.log("Database seeded successfully!");
        console.log("New readings added:", insertedCount);
        console.log("Email:", demoUser.email);
        console.log("Password:", demoUser.password);
        console.log("==============================");

    } catch (error) {

        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Seeding failed:", error.message);

        process.exitCode = 1;

    } finally {

        if (client) {
            client.release();
        }

        await pool.end();

    }

};

seedDatabase();