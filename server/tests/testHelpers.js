const pool = require("../config/db");

const clearDatabase = async () => {

    const result = await pool.query(
        "SELECT current_database()"
    );

    if (result.rows[0].current_database !== "sweety_test_db") {
        throw new Error("Unsafe database. Cleanup cancelled.");
    }

    await pool.query(
        "TRUNCATE TABLE readings, users RESTART IDENTITY CASCADE"
    );

};

const request = require("supertest");
const app = require("../app");

const createTestUser = async (userData = {}) => {

    const user = {
        name: "Test User",
        email: "test@example.com",
        password: "Test@123",
        ...userData
    };

    const registerResponse = await request(app)
        .post("/api/auth/register")
        .send(user);

    if (registerResponse.statusCode !== 201) {
        throw new Error("Test user registration failed.");
    }

    const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
            email: user.email,
            password: user.password
        });

    if (loginResponse.statusCode !== 200) {
        throw new Error("Test user login failed.");
    }

    return {
        token: loginResponse.body.token,
        user: loginResponse.body.user
    };
};

module.exports = { clearDatabase,createTestUser };