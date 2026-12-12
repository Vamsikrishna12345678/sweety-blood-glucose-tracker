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
        <div>

            <div className="mb-4">

                <h2 className="fw-bold">
                    Manage Readings
                </h2>

                <p className="text-muted">
                    Add, edit and manage your blood glucose records.
                </p>

            </div>

            {error && (

                <div className="alert alert-danger" role="alert">
                    {error}
                </div>

            )}

            {success && (

                <div className="alert alert-success" role="status">
                    {success}
                </div>

            )}

            <ReadingForm
                key={editingReading?.id ?? "new"}
                editingReading={editingReading}
                onSave={handleSave}
                onCancel={handleCancel}
                submitting={submitting || deleting || loading}
            />

            {loading ? (

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-success"
                        role="status"
                    >
                        <span className="visually-hidden">
                            Loading...
                        </span>
                    </div>

                    <p className="text-muted mt-3">
                        Loading readings...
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

        </div>
    );
}

export default Readings;