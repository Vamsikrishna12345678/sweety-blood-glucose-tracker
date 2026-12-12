function DailyReportTable({ readings = [] }) {

    return (
        <div className="card border-0 shadow-sm mb-4">

            <div className="card-body">

                <h5 className="fw-bold mb-3">
                    Daily Glucose Readings
                </h5>

                {readings.length === 0 ? (

                    <div className="text-center py-4">

                        <p className="text-muted mb-0">
                            No readings found for this date.
                        </p>

                    </div>

                ) : (

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead className="table-light">

                                <tr>
                                    <th>Time Slot</th>
                                    <th>Glucose (mg/dL)</th>
                                </tr>

                            </thead>

                            <tbody>

                                {readings.map((reading) => (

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
    );
}

export default DailyReportTable;