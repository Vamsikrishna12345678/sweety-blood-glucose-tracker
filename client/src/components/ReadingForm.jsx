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
        <section className={`reading-form-card mb-4 ${editingReading ? "reading-form-editing" : ""}`}>

            {/* Form Header */}

            <div className="reading-form-header">

                <div className="reading-form-heading">

                    <div className="reading-form-icon">

                        <i
                            className={`bi ${editingReading
                                ? "bi-pencil-square"
                                : "bi-plus-circle"}`}
                            aria-hidden="true"
                        ></i>

                    </div>

                    <div>

                        <h5 className="reading-form-title">

                            {editingReading
                                ? "Edit Glucose Reading"
                                : "Add New Reading"}

                        </h5>

                        <p className="reading-form-description">

                            {editingReading
                                ? "Update your existing glucose measurement."
                                : "Enter your glucose measurement details."}

                        </p>

                    </div>

                </div>

                {editingReading && (
                    <span className="reading-edit-badge">
                        Editing
                    </span>
                )}

            </div>

            <div className="reading-form-body">

                {/* Validation Error */}

                {error && (
                    <div className="alert alert-danger" role="alert">

                        <i
                            className="bi bi-exclamation-circle me-2"
                            aria-hidden="true"
                        ></i>

                        {error}

                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>

                    <div className="row g-3">

                        {/* Reading Date */}

                        <div className="col-md-4">

                            <label
                                htmlFor="reading_date"
                                className="form-label"
                            >
                                <i
                                    className="bi bi-calendar3 me-2"
                                    aria-hidden="true"
                                ></i>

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

                        {/* Reading Slot */}

                        <div className="col-md-4">

                            <label
                                htmlFor="slot"
                                className="form-label"
                            >
                                <i
                                    className="bi bi-clock me-2"
                                    aria-hidden="true"
                                ></i>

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

                        {/* Glucose Value */}

                        <div className="col-md-4">

                            <label
                                htmlFor="value"
                                className="form-label"
                            >
                                <i
                                    className="bi bi-droplet me-2"
                                    aria-hidden="true"
                                ></i>

                                Glucose Value
                            </label>

                            <div className="input-group">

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
                                    aria-describedby="glucoseHelp"
                                    disabled={submitting}
                                    required
                                />

                                <span className="input-group-text glucose-unit">
                                    mg/dL
                                </span>

                            </div>

                        </div>

                    </div>

                    {/* Input Guidelines */}

                    <div
                        className="reading-form-guideline"
                        id="glucoseHelp"
                    >

                        <i
                            className="bi bi-info-circle"
                            aria-hidden="true"
                        ></i>

                        <span>
                            Enter a whole number between 40 and 600 mg/dL.
                            Only one reading per time slot is allowed each day.
                        </span>

                    </div>

                    {/* Form Actions */}

                    <div className="reading-form-actions">

                        <button
                            type="submit"
                            className="btn btn-sweety reading-save-btn"
                            disabled={submitting}
                        >

                            {submitting ? (

                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        aria-hidden="true"
                                    ></span>

                                    Saving...
                                </>

                            ) : (

                                <>
                                    <i
                                        className={`bi ${editingReading
                                            ? "bi-check2-circle"
                                            : "bi-plus-circle"}`}
                                        aria-hidden="true"
                                    ></i>

                                    {editingReading
                                        ? "Update Reading"
                                        : "Save Reading"}
                                </>

                            )}

                        </button>

                        {editingReading && (

                            <button
                                type="button"
                                className="btn reading-cancel-btn"
                                onClick={onCancel}
                                disabled={submitting}
                            >

                                <i
                                    className="bi bi-x-circle"
                                    aria-hidden="true"
                                ></i>

                                Cancel

                            </button>

                        )}

                    </div>

                </form>

            </div>

        </section>
    );
}

export default ReadingForm;