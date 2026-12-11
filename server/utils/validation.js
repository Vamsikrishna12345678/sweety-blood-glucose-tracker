const validSlots = [
    "Morning (fasting)",
    "After breakfast",
    "After lunch",
    "After dinner"
];

const validateReading = (reading_date, slot, value) => {

    // Required fields
    if (!reading_date || !slot ||
        value === undefined || value === null) {
        return "All fields are required.";
    }

    // Validate date format
    if (
        typeof reading_date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
    ) {
        return "Date must be in YYYY-MM-DD format.";
    }

    // Validate actual calendar date
    const date = new Date(reading_date);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== reading_date
    ) {
        return "Invalid reading date.";
    }

    // Get today's date in Indian Standard Time
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    // Prevent future dates
    if (reading_date > today) {
        return "Future dates are not allowed.";
    }

    // Validate slot
    if (!validSlots.includes(slot)) {
        return "Invalid reading slot.";
    }

    // Validate integer value
    if (!Number.isInteger(value)) {
        return "Glucose value must be a whole number.";
    }

    // Validate glucose range
    if (value < 40 || value > 600) {
        return "Glucose value must be between 40 and 600 mg/dL.";
    }

    return null;
};

const validateReportDate = (date) => {

    if (!date) {
        return "Date is required.";
    }

    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return "Date must be in YYYY-MM-DD format.";
    }

    const parsedDate = new Date(date);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date ||
        date.startsWith("0000")
    ) {
        return "Invalid date.";
    }

    return null;
};
module.exports = { validateReading,validateReportDate };