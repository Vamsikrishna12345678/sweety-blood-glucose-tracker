const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

const {
    clearDatabase,
    createTestUser
} = require("./testHelpers");

let token;
let userId;

const sampleReadings = [
    ["2026-11-15", "Morning (fasting)", 100],
    ["2026-11-30", "After dinner", 140],
    ["2026-12-01", "Morning (fasting)", 100],
    ["2026-12-05", "After lunch", 150],
    ["2026-12-10", "Morning (fasting)", 110],
    ["2026-12-10", "After breakfast", 145],
    ["2026-12-10", "After lunch", 160],
    ["2026-12-10", "After dinner", 130],
    ["2026-12-11", "Morning (fasting)", 180]
];

const insertReading = async (id, date, slot, value) => {

    await pool.query(
        `INSERT INTO readings
        (user_id, reading_date, slot, value)
        VALUES ($1, $2, $3, $4)`,
        [id, date, slot, value]
    );

};

const getReport = (type, date) => {

    return request(app)
        .get(`/api/reports/${type}`)
        .query({ date })
        .set("Authorization", `Bearer ${token}`);

};

beforeEach(async () => {

    await clearDatabase();

    const result = await createTestUser();

    token = result.token;
    userId = result.user.id;

    for (const [date, slot, value] of sampleReadings) {

        await insertReading(userId, date, slot, value);

    }

});

afterAll(async () => {
    await pool.end();
});

describe("Daily Report API", () => {

    // Test 1

    test("Should calculate daily report statistics", async () => {

        const response = await getReport(
            "daily", "2026-12-10"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.summary).toEqual({
            highest: 160,
            lowest: 110,
            average: 136.3,
            total_readings: 4
        });

    });

    // Test 2

    test("Should return readings in correct slot order", async () => {

        const response = await getReport(
            "daily", "2026-12-10"
        );

        const slots = response.body.readings.map(
            reading => reading.slot
        );

        expect(slots).toEqual([
            "Morning (fasting)",
            "After breakfast",
            "After lunch",
            "After dinner"
        ]);

    });

    // Test 3

    test("Should return an empty daily report", async () => {

        const response = await getReport(
            "daily", "2026-12-02"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.summary).toEqual({
            highest: null,
            lowest: null,
            average: null,
            total_readings: 0
        });

        expect(response.body.readings).toEqual([]);

    });

    // Test 4

    test("Should calculate statistics for a single reading", async () => {

        const response = await getReport(
            "daily", "2026-12-05"
        );

        expect(response.body.summary).toEqual({
            highest: 150,
            lowest: 150,
            average: 150,
            total_readings: 1
        });

    });

});

describe("Month-to-Date Report API", () => {

    // Test 5

    test("Should calculate month-to-date statistics", async () => {

        const response = await getReport(
            "month-to-date", "2026-12-10"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.summary).toEqual({
            highest: 160,
            lowest: 100,
            average: 132.5,
            total_readings: 6
        });

    });

    // Test 6

    test("Should return the correct month-to-date period", async () => {

        const response = await getReport(
            "month-to-date", "2026-12-10"
        );

        expect(response.body.start_date)
            .toBe("2026-12-01");

        expect(response.body.end_date)
            .toBe("2026-12-10");

    });

    // Test 7

    test("Should exclude readings after selected date", async () => {

        const response = await getReport(
            "month-to-date", "2026-12-10"
        );

        expect(response.body.summary.highest)
            .toBe(160);

        expect(response.body.summary.total_readings)
            .toBe(6);

    });

    // Test 8

    test("Should return an empty month-to-date report", async () => {

        const response = await getReport(
            "month-to-date", "2026-10-15"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.summary).toEqual({
            highest: null,
            lowest: null,
            average: null,
            total_readings: 0
        });

    });

});

describe("Previous Month Report API", () => {

    // Test 9

    test("Should calculate previous month statistics", async () => {

        const response = await getReport(
            "previous-month", "2026-12-10"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.summary).toEqual({
            highest: 140,
            lowest: 100,
            average: 120,
            total_readings: 2
        });

    });

    // Test 10

    test("Should return correct previous month period", async () => {

        const response = await getReport(
            "previous-month", "2026-12-10"
        );

        expect(response.body.start_date)
            .toBe("2026-11-01");

        expect(response.body.end_date)
            .toBe("2026-11-30");

    });

    // Test 11

    test("Should handle January year boundary", async () => {

        const response = await getReport(
            "previous-month", "2026-01-15"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.start_date)
            .toBe("2025-12-01");

        expect(response.body.end_date)
            .toBe("2025-12-31");

    });

    // Test 12

    test("Should handle February in a leap year", async () => {

        const response = await getReport(
            "previous-month", "2024-03-15"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.start_date)
            .toBe("2024-02-01");

        expect(response.body.end_date)
            .toBe("2024-02-29");

    });

    // Test 13

    test("Should return an empty previous month report", async () => {

        const response = await getReport(
            "previous-month", "2026-10-15"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body.summary).toEqual({
            highest: null,
            lowest: null,
            average: null,
            total_readings: 0
        });

    });

});

describe("Report Validation", () => {

    // Test 14

    test("Should reject a missing report date", async () => {

        const response = await request(app)
            .get("/api/reports/daily")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);

    });

    // Test 15

    test("Should reject an invalid calendar date", async () => {

        const response = await getReport(
            "daily", "2026-02-30"
        );

        expect(response.statusCode).toBe(400);

    });

    // Test 16

    test("Should reject reports without authentication", async () => {

        const response = await request(app)
            .get("/api/reports/daily")
            .query({ date: "2026-12-10" });

        expect(response.statusCode).toBe(401);

    });

});