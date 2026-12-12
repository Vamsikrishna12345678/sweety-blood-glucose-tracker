const slotIcons = {
    "Morning (fasting)": "bi-sunrise",
    "After breakfast": "bi-cup-hot",
    "After lunch": "bi-sun",
    "After dinner": "bi-moon-stars"
};

function ReadingTable({
    readings,
    onEdit,
    onDelete,
    busy
}) {

    const renderActions = (reading) => (

        <div className="reading-history-actions">

            <button
                type="button"
                className="btn reading-edit-btn"
                onClick={() => onEdit(reading)}
                disabled={busy}
            >
                <i
                    className="bi bi-pencil-square"
                    aria-hidden="true"
                ></i>

                Edit
            </button>

            <button
                type="button"
                className="btn reading-delete-btn"
                onClick={() => onDelete(reading)}
                disabled={busy}
            >
                <i
                    className="bi bi-trash3"
                    aria-hidden="true"
                ></i>

                Delete
            </button>

        </div>
    );

    return (
        <section className="reading-history-card">

            {/* Reading History Header */}

            <div className="reading-history-header">

                <div className="reading-history-heading">

                    <div className="reading-history-icon">

                        <i
                            className="bi bi-clipboard-data"
                            aria-hidden="true"
                        ></i>

                    </div>

                    <div>

                        <h5 className="reading-history-title">
                            Reading History
                        </h5>

                        <p className="reading-history-description">
                            View and manage your recorded readings.
                        </p>

                    </div>

                </div>

                <span className="reading-history-count">

                    {readings.length}
                    {" "}
                    {readings.length === 1 ? "reading" : "readings"}

                </span>

            </div>

            {readings.length === 0 ? (

                /* Empty State */

                <div className="reading-history-empty">

                    <i
                        className="bi bi-clipboard-x"
                        aria-hidden="true"
                    ></i>

                    <h5>No readings available</h5>

                    <p>
                        Add your first glucose reading using the form above.
                    </p>

                </div>

            ) : (

                <>

                    {/* Desktop Reading Table */}

                    <div className="table-responsive reading-desktop-table">

                        <table className="table reading-history-table align-middle mb-0">

                            <thead>

                                <tr>
                                    <th scope="col">Date</th>
                                    <th scope="col">Time Slot</th>
                                    <th scope="col">Glucose (mg/dL)</th>
                                    <th scope="col">Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {readings.map((reading) => (

                                    <tr key={reading.id}>

                                        <td>

                                            <div className="reading-history-date">

                                                <i
                                                    className="bi bi-calendar3"
                                                    aria-hidden="true"
                                                ></i>

                                                {reading.reading_date}

                                            </div>

                                        </td>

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

                                        <td>

                                            <span className="reading-history-value">
                                                {reading.value}
                                            </span>

                                        </td>

                                        <td>
                                            {renderActions(reading)}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* Mobile Reading Cards */}

                    <div className="reading-mobile-list">

                        {readings.map((reading) => (

                            <article
                                className="reading-mobile-card"
                                key={reading.id}
                            >

                                <div className="reading-mobile-content">

                                    <div className="reading-slot-icon">

                                        <i
                                            className={`bi ${slotIcons[reading.slot] || "bi-activity"}`}
                                            aria-hidden="true"
                                        ></i>

                                    </div>

                                    <div className="reading-mobile-info">

                                        <h6>
                                            {reading.slot}
                                        </h6>

                                        <p>

                                            <i
                                                className="bi bi-calendar3 me-1"
                                                aria-hidden="true"
                                            ></i>

                                            {reading.reading_date}

                                        </p>

                                    </div>

                                    <div className="reading-mobile-value">

                                        <strong>
                                            {reading.value}
                                        </strong>

                                        <small>mg/dL</small>

                                    </div>

                                </div>

                                <div className="reading-mobile-actions">

                                    {renderActions(reading)}

                                </div>

                            </article>

                        ))}

                    </div>

                </>

            )}

        </section>
    );
}

export default ReadingTable;