const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

const {
    clearDatabase,
    createTestUser
} = require("./testHelpers");

let userA;
let userB;
let readingId;

const sampleReading = {
    reading_date: "2026-12-10",
    slot: "Morning (fasting)",
    value: 120
};

beforeEach(async () => {

    await clearDatabase();

    userA = await createTestUser({
        name: "User A",
        email: "usera@example.com"
    });

    userB = await createTestUser({
        name: "User B",
        email: "userb@example.com"
    });

    const response = await request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${userA.token}`)
        .send(sampleReading);

    expect(response.statusCode).toBe(201);

    readingId = response.body.reading.id;

});

afterAll(async () => {
    await pool.end();
});

describe("User Data Isolation", () => {

    // Test 1

    test("Should only return authenticated user's readings", async () => {

        const responseA = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${userA.token}`);

        expect(responseA.statusCode).toBe(200);
        expect(responseA.body.count).toBe(1);

        const responseB = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${userB.token}`);

        expect(responseB.statusCode).toBe(200);
        expect(responseB.body.count).toBe(0);
        expect(responseB.body.readings).toEqual([]);

    });

    // Test 2

    test("Should prevent access to another user's reading", async () => {

        const response = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${userB.token}`);

        expect(response.statusCode).toBe(404);

    });

    // Test 3

    test("Should prevent modifying or deleting another user's reading", async () => {

        const updateResponse = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${userB.token}`)
            .send({
                ...sampleReading,
                value: 500
            });

        expect(updateResponse.statusCode).toBe(404);

        const deleteResponse = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${userB.token}`);

        expect(deleteResponse.statusCode).toBe(404);

        const check = await request(app)
            .get(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${userA.token}`);

        expect(check.statusCode).toBe(200);
        expect(check.body.reading.value).toBe(120);

    });

    // Test 4

    test("Should isolate reports and allow same slots for different users", async () => {

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${userB.token}`)
            .send({
                ...sampleReading,
                value: 200
            });

        expect(response.statusCode).toBe(201);

        const reportTypes = [
            "daily",
            "month-to-date",
            "previous-month"
        ];

        for (const type of reportTypes) {

            const date = type === "previous-month"
                ? "2027-01-10"
                : "2026-12-10";

            const reportA = await request(app)
                .get(`/api/reports/${type}`)
                .query({ date })
                .set("Authorization", `Bearer ${userA.token}`);

            const reportB = await request(app)
                .get(`/api/reports/${type}`)
                .query({ date })
                .set("Authorization", `Bearer ${userB.token}`);

            expect(reportA.statusCode).toBe(200);
            expect(reportB.statusCode).toBe(200);

            expect(reportA.body.summary.average).toBe(120);
            expect(reportB.body.summary.average).toBe(200);

            expect(reportA.body.summary.total_readings).toBe(1);
            expect(reportB.body.summary.total_readings).toBe(1);

        }

    });

});