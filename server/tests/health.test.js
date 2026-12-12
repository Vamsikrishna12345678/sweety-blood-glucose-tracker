const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Health Check API", () => {

    afterAll(async () => {
        await pool.end();
    });

    test("Should connect to the test database", async () => {

        const result = await pool.query(
            "SELECT current_database()"
        );

        expect(result.rows[0].current_database)
            .toBe("sweety_test_db");

    });

    test("Should return server and database status", async () => {

        const response = await request(app)
            .get("/api/health");

        expect(response.statusCode).toBe(200);

        expect(response.body.server).toBe("Running");

        expect(response.body.database).toBe("Connected");

    });

    test("Should return welcome message", async () => {

        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);

        expect(response.body.message)
            .toBe("Welcome to Sweety Blood Glucose Tracker");

    });

});