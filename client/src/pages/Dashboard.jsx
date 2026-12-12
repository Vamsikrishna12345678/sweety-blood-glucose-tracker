import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import api from "../api/axios";
import useAuth from "../context/useAuth";
import SummaryCards from "../components/SummaryCards";
import { getTodayDate } from "../utils/date";

const slotIcons = {
    "Morning (fasting)": "bi-sunrise",
    "After breakfast": "bi-cup-hot",
    "After lunch": "bi-sun",
    "After dinner": "bi-moon-stars"
};

function Dashboard() {

    const { user } = useAuth();

    const [date, setDate] = useState(getTodayDate);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        const fetchDailyReport = async () => {

            try {

                const response = await api.get(
                    "/reports/daily",
                    {
                        params: { date },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setReport(response.data);
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load daily report."
                    );

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        };

        fetchDailyReport();

        return () => controller.abort();

    }, [date]);

    const handleDateChange = (e) => {

        const selectedDate = e.target.value;

        if (selectedDate && selectedDate !== date) {

            setLoading(true);
            setError("");
            setReport(null);
            setDate(selectedDate);

        }
    };

    return (
        <div className="dashboard-page">

            {/* Welcome Section */}

            <section className="dashboard-welcome">

                <div className="dashboard-welcome-content">

                    <span className="dashboard-eyebrow">
                        <i
                            className="bi bi-heart-pulse"
                            aria-hidden="true"
                        ></i>
                        YOUR HEALTH DASHBOARD
                    </span>

                    <h2 className="dashboard-heading">
                        Welcome, {user?.name}!
                    </h2>

                    <p className="dashboard-description">
                        Track and manage your blood glucose readings.
                    </p>

                </div>

                <Link
                    to="/readings"
                    className="btn btn-sweety dashboard-add-btn"
                >
                    <i
                        className="bi bi-plus-circle"
                        aria-hidden="true"
                    ></i>
                    Add Reading
                </Link>

            </section>

            {/* Date Selection */}

            <section className="dashboard-date-card">

                <div className="dashboard-date-info">

                    <div className="dashboard-section-icon">
                        <i
                            className="bi bi-calendar3"
                            aria-hidden="true"
                        ></i>
                    </div>

                    <div>

                        <label
                            htmlFor="dashboardDate"
                            className="dashboard-date-label"
                        >
                            Select Date
                        </label>

                        <p className="dashboard-date-description">
                            View your daily glucose summary
                        </p>

                    </div>

                </div>

                <input
                    id="dashboardDate"
                    type="date"
                    className="form-control date-input dashboard-date-input"
                    value={date}
                    max={getTodayDate()}
                    onChange={handleDateChange}
                />

            </section>

            {/* Error Message */}

            {error && (
                <div className="alert alert-danger" role="alert">
                    <i
                        className="bi bi-exclamation-circle me-2"
                        aria-hidden="true"
                    ></i>
                    {error}
                </div>
            )}

            {/* Loading State */}

            {loading ? (

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-success"
                        role="status"
                    >
                        <span className="visually-hidden">
                            Loading...
                        </span>
                    </div>

                    <p className="mt-3 text-muted">
                        Loading daily report...
                    </p>

                </div>

            ) : report && (

                <>

                    {/* Summary Cards */}

                    <div className="dashboard-section-heading">

                        <h5>Glucose Overview</h5>

                        <span>Daily summary</span>

                    </div>

                    <SummaryCards summary={report.summary} />

                    {/* Daily Readings */}

                    <section className="dashboard-readings-card">

                        <div className="dashboard-table-header">

                            <div className="dashboard-date-info">

                                <div className="dashboard-section-icon">
                                    <i
                                        className="bi bi-clipboard2-pulse"
                                        aria-hidden="true"
                                    ></i>
                                </div>

                                <div>

                                    <h5 className="dashboard-table-title">
                                        Daily Glucose Readings
                                    </h5>

                                    <p className="dashboard-date-description">
                                        Your recorded glucose measurements
                                    </p>

                                </div>

                            </div>

                            <span className="dashboard-reading-count">
                                {report.readings.length} of 4 slots
                            </span>

                        </div>

                        {report.readings.length === 0 ? (

                            <div className="dashboard-empty-state">

                                <i
                                    className="bi bi-clipboard-x"
                                    aria-hidden="true"
                                ></i>

                                <h5>No readings yet</h5>

                                <p className="text-muted">
                                    No readings found for this date.
                                </p>

                                <Link
                                    to="/readings"
                                    className="btn btn-sweety"
                                >
                                    <i
                                        className="bi bi-plus-circle me-2"
                                        aria-hidden="true"
                                    ></i>
                                    Add Your Reading
                                </Link>

                            </div>

                        ) : (

                            <div className="table-responsive">

                                <table className="table dashboard-table align-middle mb-0">

                                    <thead>

                                        <tr>
                                            <th scope="col">Time Slot</th>
                                            <th scope="col" className="text-end">
                                                Glucose (mg/dL)
                                            </th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {report.readings.map((reading) => (

                                            <tr key={reading.id}>

                                                <td>

                                                    <div className="reading-slot">

                                                        <div className="reading-slot-icon">

                                                            <i
                                                                className={`bi ${slotIcons[reading.slot] || "bi-activity"}`}
                                                                aria-hidden="true"
                                                            ></i>

                                                        </div>

                                                        <span>
                                                            {reading.slot}
                                                        </span>

                                                    </div>

                                                </td>

                                                <td className="text-end">

                                                    <span className="dashboard-glucose-value">
                                                        {reading.value}
                                                    </span>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </section>

                </>

            )}

            <footer className="dashboard-footer">
                <i
                    className="bi bi-heart-pulse me-2"
                    aria-hidden="true"
                ></i>
                Sweety — Blood Glucose Tracker
            </footer>

        </div>
    );
}

export default Dashboard;