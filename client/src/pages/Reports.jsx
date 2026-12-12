import { useState, useEffect } from "react";

import api from "../api/axios";
import SummaryCards from "../components/SummaryCards";
import DailyReportTable from "../components/DailyReportTable";

import { reportTypes } from "../constants/reportTypes";
import { getTodayDate } from "../utils/date";

function Reports() {

    const [reportType, setReportType] = useState("daily");
    const [date, setDate] = useState(getTodayDate);

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        const fetchReport = async () => {

            setLoading(true);
            setError("");
            setReport(null);

            try {

                const response = await api.get(
                    `/reports/${reportType}`,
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
                        "Unable to generate report."
                    );

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        };

        fetchReport();

        return () => controller.abort();

    }, [reportType, date]);


    return (
        <div>

            <div className="mb-4">

                <h2 className="fw-bold">
                    Glucose Reports
                </h2>

                <p className="text-muted">
                    Review your blood glucose statistics
                    over different periods.
                </p>

            </div>


            {/* Report filters */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body p-4">

                    <div className="row g-3">

                        <div className="col-lg-8">

                            <label className="form-label fw-semibold">
                                Report Type
                            </label>

                            <div className="d-flex flex-wrap gap-2">

                                {reportTypes.map((type) => (

                                    <button
                                        key={type.value}
                                        type="button"
                                        className={
                                            reportType === type.value
                                                ? "btn btn-sweety"
                                                : "btn btn-outline-sweety"
                                        }
                                        aria-pressed={
                                            reportType === type.value
                                        }
                                        onClick={() =>
                                            setReportType(type.value)
                                        }
                                    >
                                        {type.label}
                                    </button>

                                ))}

                            </div>

                        </div>

                        <div className="col-lg-4">

                            <label
                                htmlFor="reportDate"
                                className="form-label fw-semibold"
                            >
                                Select Date
                            </label>

                            <input
                                id="reportDate"
                                type="date"
                                className="form-control"
                                value={date}
                                max={getTodayDate()}
                                onChange={(e) => {

                                    if (e.target.value) {
                                        setDate(e.target.value);
                                    }

                                }}
                            />

                        </div>

                    </div>

                    {report && (

                        <div className="report-period mt-3">

                            <strong>Report Period: </strong>

                            {report.report_type === "daily"
                                ? report.date
                                : `${report.start_date} to ${report.end_date}`
                            }

                        </div>

                    )}

                </div>

            </div>


            {/* Error message */}

            {error && (

                <div className="alert alert-danger" role="alert">
                    {error}
                </div>

            )}


            {/* Report content */}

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

                    <p className="text-muted mt-3">
                        Generating report...
                    </p>

                </div>

            ) : report && (

                <>

                    <SummaryCards summary={report.summary} />

                    {report.summary.total_readings === 0 ? (

                        <div className="card border-0 shadow-sm">

                            <div className="card-body text-center py-5">

                                <h5>No Readings Available</h5>

                                <p className="text-muted mb-0">
                                    No glucose readings were recorded
                                    during the selected period.
                                </p>

                            </div>

                        </div>

                    ) : report.report_type === "daily" ? (

                        <DailyReportTable
                            readings={report.readings}
                        />

                    ) : (

                        <div className="card border-0 shadow-sm">

                            <div className="card-body p-4">

                                <h5 className="fw-bold">
                                    Report Overview
                                </h5>

                                <p className="text-muted mb-0">

                                    {report.summary.total_readings}
                                    {" "}glucose reading(s) recorded
                                    during the selected period.

                                </p>

                            </div>

                        </div>

                    )}

                </>

            )}

        </div>
    );
}

export default Reports;