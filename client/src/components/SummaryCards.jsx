function SummaryCards({ summary }) {

    const cards = [
        {
            title: "Highest",
            value: summary?.highest ?? "—",
            unit: "mg/dL",
            color: "text-warning"
        },
        {
            title: "Lowest",
            value: summary?.lowest ?? "—",
            unit: "mg/dL",
            color: "text-primary"
        },
        {
            title: "Average",
            value: summary?.average != null
                ? Number(summary.average).toFixed(1)
                : "—",
            unit: "mg/dL",
            color: "text-success"
        },
        {
            title: "Total Readings",
            value: summary?.total_readings ?? 0,
            unit: "Readings",
            color: "text-dark"
        }
    ];

    return (
        <div className="row g-3 mb-4">

            {cards.map((card) => (

                <div
                    className="col-6 col-lg-3"
                    key={card.title}
                >

                    <div className="card summary-card shadow-sm h-100">

                        <div className="card-body">

                            <p className="text-muted mb-2">
                                {card.title}
                            </p>

                            <h2 className={`fw-bold ${card.color}`}>
                                {card.value}
                            </h2>

                            <small className="text-muted">
                                {card.unit}
                            </small>

                        </div>

                    </div>

                </div>

            ))}

        </div>
    );
}

export default SummaryCards;