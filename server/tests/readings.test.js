const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

const {
    clearDatabase,
    createTestUser
} = require("./testHelpers");

let token;

const sampleReading = {
    reading_date: "2026-12-01",
    slot: "Morning (fasting)",
    value: 120
};

const addReading = (data = sampleReading) => {
    return request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send(data);
};

beforeEach(async () => {

    await clearDatabase();

    const result = await createTestUser();

    token = result.token;

});

afterAll(async () => {
    await pool.end();
});

describe("Glucose Reading CRUD API", () => {

    // Test 1: Create reading

    test("Should create a glucose reading", async () => {

        const response = await addReading();

        expect(response.statusCode).toBe(201);

        expect(response.body.reading.value).toBe(120);

        expect(response.body.reading.slot)
            .toBe("Morning (fasting)");

        expect(response.body.reading.reading_date)
            .toBe("2026-12-01");

    });

    // Test 2: Retrieve all readings

    test("Should retrieve all readings", async () => {

        await addReading();

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        expect(response.body.count).toBe(1);

        expect(response.body.readings).toHaveLength(1);

    });

    // Test 3: Retrieve reading by ID

    test("Should retrieve a reading by ID", async () => {

        const created = await addReading();

        const id = created.body.reading.id;

        const response = await request(app)
            .get(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        expect(response.body.reading.id).toBe(id);

    });

    // Test 4: Update reading

    test("Should update an existing reading", async () => {

        const created = await addReading();

        const id = created.body.reading.id;

        const response = await request(app)
            .put(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                ...sampleReading,
                value: 145
            });

        expect(response.statusCode).toBe(200);

        expect(response.body.reading.value).toBe(145);

    });

    // Test 5: Delete reading

    test("Should delete an existing reading", async () => {

        const created = await addReading();

        const id = created.body.reading.id;

        const response = await request(app)
            .delete(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        const check = await request(app)
            .get(`/api/readings/${id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(check.statusCode).toBe(404);

    });

    // Test 6: Empty readings

    test("Should return an empty readings list", async () => {

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        expect(response.body.count).toBe(0);

        expect(response.body.readings).toEqual([]);

    });

    // Test 7: Nonexistent reading

    test("Should reject a nonexistent reading ID", async () => {

        const response = await request(app)
            .get("/api/readings/99999")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(404);

    });

    // Test 8: Invalid ID

    test("Should reject an invalid reading ID", async () => {

        const response = await request(app)
            .get("/api/readings/abc")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(400);

    });

});

describe("Glucose Reading Validation", () => {

    // Test 9: Missing value

    test("Should reject a missing glucose value", async () => {

        const response = await addReading({
            reading_date: sampleReading.reading_date,
            slot: sampleReading.slot
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 10: Below minimum

    test("Should reject glucose value below 40", async () => {

        const response = await addReading({
            ...sampleReading,
            value: 39
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 11: Above maximum

    test("Should reject glucose value above 600", async () => {

        const response = await addReading({
            ...sampleReading,
            value: 601
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 12: Decimal value

    test("Should reject decimal glucose values", async () => {

        const response = await addReading({
            ...sampleReading,
            value: 120.5
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 13: String value

    test("Should reject string glucose values", async () => {

        const response = await addReading({
            ...sampleReading,
            value: "120"
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 14: Invalid slot

    test("Should reject an invalid reading slot", async () => {

        const response = await addReading({
            ...sampleReading,
            slot: "Midnight"
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 15: Future date

    test("Should reject future reading dates", async () => {

        const response = await addReading({
            ...sampleReading,
            reading_date: "2999-01-01"
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 16: Invalid date format

    test("Should reject an invalid date format", async () => {

        const response = await addReading({
            ...sampleReading,
            reading_date: "01-12-2026"
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 17: Invalid calendar date

    test("Should reject an invalid calendar date", async () => {

        const response = await addReading({
            ...sampleReading,
            reading_date: "2026-02-30"
        });

        expect(response.statusCode).toBe(400);

    });

    // Test 18: Duplicate reading

    test("Should reject duplicate date and slot", async () => {

        await addReading();

        const response = await addReading();

        expect(response.statusCode).toBe(409);

    });

    // Test 19: Minimum valid value

    test("Should accept glucose value of 40", async () => {

        const response = await addReading({
            ...sampleReading,
            value: 40
        });

        expect(response.statusCode).toBe(201);

    });

    // Test 20: Maximum valid value

    test("Should accept glucose value of 600", async () => {

        const response = await addReading({
            ...sampleReading,
            value: 600
        });

        expect(response.statusCode).toBe(201);

    });

});

describe("Daily Reading Limit", () => {

    test("Should allow four unique slots per day", async () => {

        const slots = [
            "Morning (fasting)",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        for (const slot of slots) {

            const response = await addReading({
                ...sampleReading,
                slot
            });

            expect(response.statusCode).toBe(201);

        }

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.body.count).toBe(4);

    });

    test("Should prevent a fifth reading on the same date", async () => {

        const slots = [
            "Morning (fasting)",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        for (const slot of slots) {

            const response = await addReading({
                ...sampleReading,
                slot
            });

            expect(response.statusCode).toBe(201);

        }

        const response = await addReading({
            ...sampleReading,
            value: 150
        });

        expect(response.statusCode).toBe(409);

        const check = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(check.body.count).toBe(4);

    });

    test("Should reject readings without authentication", async () => {

        const response = await request(app)
            .post("/api/readings")
            .send(sampleReading);

        expect(response.statusCode).toBe(401);

    });

});