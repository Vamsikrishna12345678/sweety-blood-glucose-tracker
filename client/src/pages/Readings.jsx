import { useState, useEffect, useCallback } from "react";

import api from "../api/axios";
import ReadingForm from "../components/ReadingForm";
import ReadingTable from "../components/ReadingTable";

function Readings() {

    const [readings, setReadings] = useState([]);
    const [editingReading, setEditingReading] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // READ all readings

    const fetchReadings = useCallback((signal) => {

        return api.get("/readings", { signal })

            .then((response) => {

                if (!signal?.aborted) {
                    setReadings(response.data.readings);
                }

            })

            .catch((error) => {

                if (!signal?.aborted) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load readings."
                    );

                }

            })

            .finally(() => {

                if (!signal?.aborted) {
                    setLoading(false);
                }

            });

    }, []);

    useEffect(() => {

        const controller = new AbortController();

        fetchReadings(controller.signal);

        return () => controller.abort();

    }, [fetchReadings]);


    // CREATE or UPDATE reading

    const handleSave = async (formData) => {

        setError("");
        setSuccess("");
        setSubmitting(true);

        try {

            let response;

            if (editingReading) {

                response = await api.put(
                    `/readings/${editingReading.id}`,
                    formData
                );

            } else {

                response = await api.post(
                    "/readings",
                    formData
                );

            }

            setSuccess(response.data.message);
            setEditingReading(null);

            await fetchReadings();

            return true;

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to save reading."
            );

            return false;

        } finally {

            setSubmitting(false);

        }

    };


    // Enable editing mode

    const handleEdit = (reading) => {

        setError("");
        setSuccess("");

        setEditingReading(reading);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };


    // Cancel editing mode

    const handleCancel = () => {

        setEditingReading(null);
        setError("");
        setSuccess("");

    };


    // DELETE reading

    const handleDelete = async (reading) => {

        const confirmed = window.confirm(
            `Delete the ${reading.slot} reading for ${reading.reading_date}?`
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");
        setDeleting(true);

        try {

            const response = await api.delete(
                `/readings/${reading.id}`
            );

            if (editingReading?.id === reading.id) {
                setEditingReading(null);
            }

            setSuccess(response.data.message);

            await fetchReadings();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to delete reading."
            );

        } finally {

            setDeleting(false);

        }

    };


    return (
        <div className="readings-page">

            {/* Page Heading */}

            <section className="readings-page-banner">

                <div className="readings-banner-content">

                    <span className="readings-eyebrow">

                        <i
                            className="bi bi-activity"
                            aria-hidden="true"
                        ></i>

                        GLUCOSE MANAGEMENT

                    </span>

                    <h2 className="readings-page-title">
                        Glucose Readings
                    </h2>

                    <p className="readings-page-description">
                        Record, update and manage your daily blood glucose
                        measurements.
                    </p>

                </div>

                {!loading && (

                    <div className="readings-banner-counter">

                        <div className="readings-counter-icon">

                            <i
                                className="bi bi-clipboard-data"
                                aria-hidden="true"
                            ></i>

                        </div>

                        <div>

                            <strong>
                                {readings.length}
                            </strong>

                            <span>
                                Recorded readings
                            </span>

                        </div>

                    </div>

                )}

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

                        <strong>Something went wrong</strong>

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


            {/* Success Notification */}

            {success && (

                <div
                    className="readings-notification readings-notification-success"
                    role="status"
                >

                    <i
                        className="bi bi-check-circle-fill notification-icon"
                        aria-hidden="true"
                    ></i>

                    <div className="notification-content">

                        <strong>Success</strong>

                        <p>{success}</p>

                    </div>

                    <button
                        type="button"
                        className="notification-close"
                        onClick={() => setSuccess("")}
                        aria-label="Dismiss success notification"
                    >

                        <i
                            className="bi bi-x-lg"
                            aria-hidden="true"
                        ></i>

                    </button>

                </div>

            )}


            {/* Reading Form */}

            <ReadingForm
                key={editingReading?.id ?? "new"}
                editingReading={editingReading}
                onSave={handleSave}
                onCancel={handleCancel}
                submitting={submitting || deleting || loading}
            />


            {/* Loading State and Reading History */}

            {loading ? (

                <div
                    className="readings-loading-card"
                    role="status"
                >

                    <div
                        className="spinner-border readings-spinner"
                        aria-hidden="true"
                    ></div>

                    <h5>Loading your readings...</h5>

                    <p>
                        Please wait while we retrieve your glucose
                        measurements.
                    </p>

                </div>

            ) : (

                <ReadingTable
                    readings={readings}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    busy={submitting || deleting}
                />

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

export default Readings;