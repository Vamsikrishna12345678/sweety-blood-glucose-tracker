import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import api from "../api/axios";
import useAuth from "../context/useAuth";
import SummaryCards from "../components/SummaryCards";
import { getTodayDate } from "../utils/date";

function Dashboard() {

    const { user } = useAuth();

    const [date, setDate] = useState(getTodayDate);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        const fetchDailyReport = async () => {

            setLoading(true);
            setError("");
            setReport(null);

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

    return (
        <div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <h2 className="fw-bold">
                        Welcome, {user?.name}!
                    </h2>

                    <p className="text-muted mb-0">
                        Track and manage your blood glucose readings.
                    </p>

                </div>

                <Link
                    to="/readings"
                    className="btn btn-sweety"
                >
                    + Add Reading
                </Link>

            </div>

            <div className="d-flex align-items-center gap-3 mb-4">

                <label
                    htmlFor="dashboardDate"
                    className="fw-semibold"
                >
                    Select Date
                </label>

                <input
                    id="dashboardDate"
                    type="date"
                    className="form-control date-input"
                    value={date}
                    max={getTodayDate()}
                    onChange={(e) => {
                        if (e.target.value) {
                            setDate(e.target.value);
                        }
                    }}
                />

            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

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

                    <SummaryCards summary={report.summary} />

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h5 className="fw-bold mb-3">
                                Daily Glucose Readings
                            </h5>

                            {report.readings.length === 0 ? (

                                <div className="text-center py-4">

                                    <p className="text-muted">
                                        No readings found for this date.
                                    </p>

                                    <Link
                                        to="/readings"
                                        className="btn btn-sweety"
                                    >
                                        Add Your Reading
                                    </Link>

                                </div>

                            ) : (

                                <div className="table-responsive">

                                    <table className="table align-middle">

                                        <thead className="table-light">

                                            <tr>
                                                <th>Time Slot</th>
                                                <th>Glucose (mg/dL)</th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {report.readings.map((reading) => (

                                                <tr key={reading.id}>

                                                    <td>
                                                        {reading.slot}
                                                    </td>

                                                    <td className="fw-semibold">
                                                        {reading.value}
                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </div>

                    </div>

                </>

            )}

        </div>
    );
}

export default Dashboard;