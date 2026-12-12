const dotenv = require("dotenv");
const path = require("path");

const result = dotenv.config({
    path: path.resolve(__dirname, "../.env.test"),
    override: true,
    quiet:true
});

if (result.error) {
    throw new Error("Unable to load .env.test file.");
}

if (
    process.env.NODE_ENV !== "test" ||
    process.env.DB_NAME !== "sweety_test_db"
) {
    throw new Error(
        "Unsafe database configuration. Tests must use sweety_test_db."
    );
}