function SummaryCards({ summary }) {

    const cards = [
        {
            title: "Highest Glucose",
            value: summary?.highest ?? "—",
            unit: "mg/dL",
            icon: "bi-graph-up-arrow",
            theme: "highest"
        },
        {
            title: "Lowest Glucose",
            value: summary?.lowest ?? "—",
            unit: "mg/dL",
            icon: "bi-graph-down-arrow",
            theme: "lowest"
        },
        {
            title: "Average Glucose",
            value: summary?.average != null
                ? Number(summary.average).toFixed(1)
                : "—",
            unit: "mg/dL",
            icon: "bi-activity",
            theme: "average"
        },
        {
            title: "Total Readings",
            value: summary?.total_readings ?? 0,
            unit: "Readings recorded",
            icon: "bi-clipboard-data",
            theme: "total"
        }
    ];

    return (
        <div className="row g-3 mb-4">

            {cards.map((card) => (

                <div
                    className="col-6 col-lg-3"
                    key={card.title}
                >

                    <div className={`card summary-card summary-${card.theme} h-100`}>

                        <div className="card-body">

                            <div className="summary-card-header">

                                <p className="summary-title">
                                    {card.title}
                                </p>

                                <div className="summary-icon">
                                    <i
                                        className={`bi ${card.icon}`}
                                        aria-hidden="true"
                                    ></i>
                                </div>

                            </div>

                            <h2 className="summary-value">
                                {card.value}
                            </h2>

                            <small className="summary-unit">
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