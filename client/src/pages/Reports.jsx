import { useState, useEffect } from "react";

import api from "../api/axios";
import SummaryCards from "../components/SummaryCards";
import DailyReportTable from "../components/DailyReportTable";

import { reportTypes } from "../constants/reportTypes";
import { getTodayDate } from "../utils/date";


const reportDetails = {

    daily: {
        icon: "bi-calendar-day",
        description: "Single day measurements",
        summary: "Daily summary"
    },

    "month-to-date": {
        icon: "bi-calendar-range",
        description: "Selected month progress",
        summary: "Month-to-date summary"
    },

    "previous-month": {
        icon: "bi-calendar-month",
        description: "Previous calendar month",
        summary: "Previous month summary"
    }

};


// Format date for display

function formatDate(value) {

    if (!value) {
        return "";
    }

    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(`${value}T00:00:00Z`));

}


function Reports() {

    const [reportType, setReportType] = useState("daily");
    const [date, setDate] = useState(getTodayDate);

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // Fetch selected report

    useEffect(() => {

        const controller = new AbortController();

        const fetchReport = async () => {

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


    // Change report type

    const handleReportTypeChange = (type) => {

        if (type === reportType) {
            return;
        }

        setLoading(true);
        setError("");
        setReport(null);
        setReportType(type);

    };


    // Change reference date

    const handleDateChange = (e) => {

        const selectedDate = e.target.value;

        if (
            !selectedDate ||
            selectedDate === date ||
            selectedDate > getTodayDate()
        ) {
            return;
        }

        setLoading(true);
        setError("");
        setReport(null);
        setDate(selectedDate);

    };


    // Reporting period

    const reportingPeriod = report
        ? report.report_type === "daily"
            ? formatDate(report.date)
            : `${formatDate(report.start_date)} – ${formatDate(report.end_date)}`
        : "";


    return (
        <div className="reports-page">

            {/* Page Heading */}

            <section className="reports-page-banner">

                <div>

                    <span className="reports-eyebrow">

                        <i
                            className="bi bi-bar-chart-line"
                            aria-hidden="true"
                        ></i>

                        GLUCOSE ANALYTICS

                    </span>

                    <h2 className="reports-page-title">
                        Glucose Reports
                    </h2>

                    <p className="reports-page-description">
                        Explore your glucose measurements across
                        different reporting periods.
                    </p>

                </div>

                <div className="reports-banner-icon">

                    <i
                        className="bi bi-bar-chart-line"
                        aria-hidden="true"
                    ></i>

                </div>

            </section>


            {/* Report Configuration */}

            <section className="report-config-card">

                <div className="report-config-header">

                    <div className="report-config-icon">

                        <i
                            className="bi bi-sliders"
                            aria-hidden="true"
                        ></i>

                    </div>

                    <div>

                        <h5 className="report-config-title">
                            Report Configuration
                        </h5>

                        <p className="report-config-description">
                            Select your report type and reference date.
                        </p>

                    </div>

                </div>


                <div className="report-config-body">

                    {/* Report Type Selection */}

                    <fieldset className="report-type-fieldset">

                        <legend className="report-field-label">
                            Report Type
                        </legend>

                        <div className="report-type-grid">

                            {reportTypes.map((type) => (

                                <button
                                    key={type.value}
                                    type="button"
                                    className={
                                        `report-type-card ${
                                            reportType === type.value
                                                ? "report-type-active"
                                                : ""
                                        }`
                                    }
                                    aria-pressed={
                                        reportType === type.value
                                    }
                                    onClick={() =>
                                        handleReportTypeChange(type.value)
                                    }
                                >

                                    <i
                                        className={`bi ${
                                            reportDetails[type.value]?.icon ||
                                            "bi-calendar"
                                        } report-type-icon`}
                                        aria-hidden="true"
                                    ></i>

                                    <strong>
                                        {type.label}
                                    </strong>

                                    <span>
                                        {reportDetails[type.value]?.description}
                                    </span>

                                </button>

                            ))}

                        </div>

                    </fieldset>


                    {/* Reference Date */}

                    <div className="report-date-section">

                        <label
                            htmlFor="reportDate"
                            className="report-field-label"
                        >

                            <i
                                className="bi bi-calendar3 me-2"
                                aria-hidden="true"
                            ></i>

                            Reference Date

                        </label>

                        <input
                            id="reportDate"
                            type="date"
                            className="form-control report-date-input"
                            value={date}
                            max={getTodayDate()}
                            onChange={handleDateChange}
                        />

                        <small className="report-date-help">
                            The reporting period is calculated
                            using this date.
                        </small>

                    </div>


                    {/* Reporting Period */}

                    {report && (

                        <div className="report-period-card">

                            <div className="report-period-icon">

                                <i
                                    className="bi bi-calendar-range"
                                    aria-hidden="true"
                                ></i>

                            </div>

                            <div>

                                <span>
                                    Reporting Period
                                </span>

                                <strong>
                                    {reportingPeriod}
                                </strong>

                            </div>

                        </div>

                    )}

                </div>

            </section>


            {/* Error Notification */}

            {error && (

                <div
                    className="readings-notification readings-notification-error"
                    role="alert"
                >

                    <i
                        className="bi bi-exclamation-circle-fill notification-icon"
                        aria-hidden="true"
                    ></i>

                    <div className="notification-content">

                        <strong>
                            Unable to generate report
                        </strong>

                        <p>{error}</p>

                    </div>

                    <button
                        type="button"
                        className="notification-close"
                        onClick={() => setError("")}
                        aria-label="Dismiss error notification"
                    >

                        <i
                            className="bi bi-x-lg"
                            aria-hidden="true"
                        ></i>

                    </button>

                </div>

            )}


            {/* Loading State */}

            {loading ? (

                <div
                    className="readings-loading-card"
                    role="status"
                >

                    <div
                        className="spinner-border readings-spinner"
                        aria-hidden="true"
                    ></div>

                    <h5>Generating your report...</h5>

                    <p>
                        Please wait while we retrieve your
                        glucose statistics.
                    </p>

                </div>

            ) : report && (

                <>

                    {/* Summary Section */}

                    <div className="dashboard-section-heading">

                        <h5>
                            Glucose Overview
                        </h5>

                        <span>
                            {reportDetails[report.report_type]?.summary}
                        </span>

                    </div>

                    <SummaryCards summary={report.summary} />


                    {/* Daily Report */}

                    {report.report_type === "daily" ? (

                        <DailyReportTable
                            readings={report.readings}
                        />

                    ) : report.summary.total_readings === 0 ? (

                        /* Monthly Empty State */

                        <section className="monthly-report-card">

                            <div className="dashboard-empty-state">

                                <i
                                    className="bi bi-clipboard-x"
                                    aria-hidden="true"
                                ></i>

                                <h5>No Readings Available</h5>

                                <p className="daily-report-empty-description">
                                    No glucose readings were recorded
                                    during the selected period.
                                </p>

                                <p className="daily-report-empty-hint">
                                    Try selecting another reference date.
                                </p>

                            </div>

                        </section>

                    ) : (

                        /* Monthly Report Overview */

                        <section className="monthly-report-card">

                            <div className="monthly-report-header">

                                <div className="report-config-icon">

                                    <i
                                        className="bi bi-bar-chart"
                                        aria-hidden="true"
                                    ></i>

                                </div>

                                <div>

                                    <h5 className="report-config-title">

                                        {report.report_type === "month-to-date"
                                            ? "Month-to-Date Overview"
                                            : "Previous Month Overview"
                                        }

                                    </h5>

                                    <p className="report-config-description">
                                        Summary of recorded glucose measurements.
                                    </p>

                                </div>

                            </div>


                            <div className="monthly-report-body">

                                <div className="monthly-overview-row">

                                    <span>

                                        <i
                                            className="bi bi-calendar-range"
                                            aria-hidden="true"
                                        ></i>

                                        Reporting Period

                                    </span>

                                    <strong>
                                        {reportingPeriod}
                                    </strong>

                                </div>


                                <div className="monthly-overview-row">

                                    <span>

                                        <i
                                            className="bi bi-clipboard-data"
                                            aria-hidden="true"
                                        ></i>

                                        Total Measurements

                                    </span>

                                    <strong>

                                        {report.summary.total_readings}
                                        {" "}readings

                                    </strong>

                                </div>


                                <div className="monthly-overview-row">

                                    <span>

                                        <i
                                            className="bi bi-activity"
                                            aria-hidden="true"
                                        ></i>

                                        Average Glucose

                                    </span>

                                    <strong>

                                        {Number(
                                            report.summary.average
                                        ).toFixed(1)}

                                        {" "}mg/dL

                                    </strong>

                                </div>


                                <div className="monthly-overview-row">

                                    <span>

                                        <i
                                            className="bi bi-graph-up"
                                            aria-hidden="true"
                                        ></i>

                                        Recorded Glucose Range

                                    </span>

                                    <strong>

                                        {report.summary.lowest}
                                        {" – "}
                                        {report.summary.highest}
                                        {" "}mg/dL

                                    </strong>

                                </div>

                            </div>

                        </section>

                    )}

                </>

            )}


            {/* Page Footer */}

            <footer className="readings-page-footer">

                <i
                    className="bi bi-heart-pulse me-2"
                    aria-hidden="true"
                ></i>

                Sweety — Blood Glucose Tracker

            </footer>

        </div>
    );
}

export default Reports;