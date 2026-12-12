function ReadingTable({
    readings,
    onEdit,
    onDelete,
    busy
}) {

    return (
        <div className="card border-0 shadow-sm">

            <div className="card-body">

                <div className="d-flex justify-content-between align-items-center mb-3">

                    <h5 className="fw-bold mb-0">
                        Reading History
                    </h5>

                    <span className="text-muted">
                        {readings.length} readings
                    </span>

                </div>

                {readings.length === 0 ? (

                    <div className="text-center py-5">

                        <h6>No readings available</h6>

                        <p className="text-muted mb-0">
                            Add your first glucose reading using the form above.
                        </p>

                    </div>

                ) : (

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>Date</th>
                                    <th>Time Slot</th>
                                    <th>Glucose (mg/dL)</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {readings.map((reading) => (

                                    <tr key={reading.id}>

                                        <td>
                                            {reading.reading_date}
                                        </td>

                                        <td>
                                            {reading.slot}
                                        </td>

                                        <td className="fw-semibold">
                                            {reading.value}
                                        </td>

                                        <td>

                                            <div className="d-flex gap-2">

                                                <button
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => onEdit(reading)}
                                                    disabled={busy}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => onDelete(reading)}
                                                    disabled={busy}
                                                >
                                                    Delete
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

export default ReadingTable;