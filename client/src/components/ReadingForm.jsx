import { useState } from "react";
import { readingSlots } from "../constants/readingSlots";
import { getTodayDate } from "../utils/date";

function ReadingForm({
    editingReading,
    onSave,
    onCancel,
    submitting
}) {

    const [formData, setFormData] = useState({
        reading_date: editingReading?.reading_date || getTodayDate(),
        slot: editingReading?.slot || "",
        value: editingReading?.value ?? ""
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        const { reading_date, slot, value } = formData;

        if (!reading_date || !slot || value === "") {
            setError("All fields are required.");
            return;
        }

        if (reading_date > getTodayDate()) {
            setError("Future dates are not allowed.");
            return;
        }

        if (!readingSlots.includes(slot)) {
            setError("Please select a valid time slot.");
            return;
        }

        const glucoseValue = Number(value);

        if (!Number.isInteger(glucoseValue)) {
            setError("Glucose value must be a whole number.");
            return;
        }

        if (glucoseValue < 40 || glucoseValue > 600) {
            setError("Glucose value must be between 40 and 600 mg/dL.");
            return;
        }

        const success = await onSave({
            reading_date,
            slot,
            value: glucoseValue
        });

        if (success && !editingReading) {

            setFormData({
                reading_date: getTodayDate(),
                slot: "",
                value: ""
            });

        }
    };

    return (
        <div className="card border-0 shadow-sm mb-4">

            <div className="card-body p-4">

                <h5 className="fw-bold mb-3">

                    {editingReading
                        ? "Edit Glucose Reading"
                        : "Add Glucose Reading"}

                </h5>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>

                    <div className="row g-3">

                        <div className="col-md-4">

                            <label
                                htmlFor="reading_date"
                                className="form-label"
                            >
                                Reading Date
                            </label>

                            <input
                                id="reading_date"
                                type="date"
                                name="reading_date"
                                className="form-control"
                                value={formData.reading_date}
                                max={getTodayDate()}
                                onChange={handleChange}
                                disabled={submitting}
                                required
                            />

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="slot"
                                className="form-label"
                            >
                                Time Slot
                            </label>

                            <select
                                id="slot"
                                name="slot"
                                className="form-select"
                                value={formData.slot}
                                onChange={handleChange}
                                disabled={submitting}
                                required
                            >

                                <option value="">
                                    Select time slot
                                </option>

                                {readingSlots.map((slot) => (

                                    <option key={slot} value={slot}>
                                        {slot}
                                    </option>

                                ))}

                            </select>

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="value"
                                className="form-label"
                            >
                                Glucose (mg/dL)
                            </label>

                            <input
                                id="value"
                                type="number"
                                name="value"
                                className="form-control"
                                placeholder="Enter glucose value"
                                value={formData.value}
                                onChange={handleChange}
                                min={40}
                                max={600}
                                step={1}
                                disabled={submitting}
                                required
                            />

                            <small className="text-muted">
                                Allowed range: 40–600 mg/dL
                            </small>

                        </div>

                    </div>

                    <div className="d-flex gap-2 mt-3">

                        <button
                            type="submit"
                            className="btn btn-sweety"
                            disabled={submitting}
                        >

                            {submitting
                                ? "Saving..."
                                : editingReading
                                    ? "Update Reading"
                                    : "Save Reading"}

                        </button>

                        {editingReading && (

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={onCancel}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                        )}

                    </div>

                </form>

            </div>

        </div>
    );
}

export default ReadingForm;