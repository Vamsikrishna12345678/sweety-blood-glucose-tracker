const request = require("supertest");
const bcrypt = require("bcrypt");
const app = require("../app");
const pool = require("../config/db");
const { clearDatabase } = require("./testHelpers");

const testUser = {
    name: "Test User",
    email: "test@example.com",
    password: "Test@123"
};

describe("Authentication API", () => {

    beforeEach(async () => {
        await clearDatabase();
    });

    afterAll(async () => {
        await pool.end();
    });

    // Test 1: Successful registration

    test("Should register a new user", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send(testUser);

        expect(response.statusCode).toBe(201);

        expect(response.body.user.email)
            .toBe(testUser.email);

        expect(response.body.user)
            .not.toHaveProperty("password_hash");

    });

    // Test 2: Password hashing

    test("Should store a hashed password", async () => {

        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const result = await pool.query(
            "SELECT password_hash FROM users WHERE email = $1",
            [testUser.email]
        );

        const hashedPassword = result.rows[0].password_hash;

        expect(hashedPassword).not.toBe(testUser.password);

        const isMatch = await bcrypt.compare(
            testUser.password,
            hashedPassword
        );

        expect(isMatch).toBe(true);

    });

    // Test 3: Duplicate email

    test("Should reject duplicate email registration", async () => {

        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/auth/register")
            .send(testUser);

        expect(response.statusCode).toBe(409);

    });

    // Test 4: Missing fields

    test("Should reject registration with missing fields", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User"
            });

        expect(response.statusCode).toBe(400);

    });

    // Test 5: Invalid email

    test("Should reject an invalid email", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                ...testUser,
                email: "invalid-email"
            });

        expect(response.statusCode).toBe(400);

    });

    // Test 6: Short password

    test("Should reject a short password", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                ...testUser,
                password: "123"
            });

        expect(response.statusCode).toBe(400);

    });

    // Test 7: Successful login

    test("Should login and return a JWT token", async () => {

        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.statusCode).toBe(200);

        expect(response.body.token).toBeDefined();

        expect(response.body.user.email)
            .toBe(testUser.email);

    });

    // Test 8: Incorrect password

    test("Should reject an incorrect password", async () => {

        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: "WrongPassword"
            });

        expect(response.statusCode).toBe(401);

    });

    // Test 9: Unregistered email

    test("Should reject an unregistered email", async () => {

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: "Test@123"
            });

        expect(response.statusCode).toBe(401);

    });

    // Test 10: Access profile with valid token

    test("Should return profile with a valid token", async () => {

        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const loginResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        const token = loginResponse.body.token;

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        expect(response.body.user.email)
            .toBe(testUser.email);

    });

    // Test 11: Missing token

    test("Should reject profile access without a token", async () => {

        const response = await request(app)
            .get("/api/auth/profile");

        expect(response.statusCode).toBe(401);

    });

    // Test 12: Invalid token

    test("Should reject an invalid token", async () => {

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", "Bearer invalid_token");

        expect(response.statusCode).toBe(401);

    });

});