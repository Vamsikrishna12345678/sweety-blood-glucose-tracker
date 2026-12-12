module.exports = {
    testEnvironment: "node",
    testMatch: ["**/tests/**/*.test.js"],
    setupFiles: ["<rootDir>/tests/setupEnv.js"],
    testTimeout: 10000,
    verbose: true
};