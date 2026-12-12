const slotIcons = {
    "Morning (fasting)": "bi-sunrise",
    "After breakfast": "bi-cup-hot",
    "After lunch": "bi-sun",
    "After dinner": "bi-moon-stars"
};

function DailyReportTable({ readings = [] }) {

    return (
        <section className="dashboard-readings-card daily-report-card mb-4">

            {/* Daily Report Header */}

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
                            Measurements recorded on the selected date.
                        </p>

                    </div>

                </div>

                <span className="dashboard-reading-count">
                    {readings.length} of 4 slots
                </span>

            </div>


            {readings.length === 0 ? (

                /* Empty State */

                <div className="dashboard-empty-state">

                    <i
                        className="bi bi-clipboard-x"
                        aria-hidden="true"
                    ></i>

                    <h5>No readings found</h5>

                    <p className="daily-report-empty-description">
                        No glucose measurements were recorded
                        on the selected date.
                    </p>

                    <p className="daily-report-empty-hint">
                        Try selecting another date or add a new reading
                        from the Readings page.
                    </p>

                </div>

            ) : (

                /* Daily Readings Table */

                <div className="table-responsive">

                    <table className="table dashboard-table align-middle mb-0">

                        <thead>

                            <tr>

                                <th scope="col">
                                    Time Slot
                                </th>

                                <th
                                    scope="col"
                                    className="text-end"
                                >
                                    Glucose (mg/dL)
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {readings.map((reading) => (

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
    );
}

export default DailyReportTable;