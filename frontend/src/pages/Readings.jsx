import { useEffect, useState } from "react";

import {
    Plus,
    HeartPulse,
    Pencil,
    Trash2,
    Save,
    X
} from "lucide-react";

import api from "../api/api.js";
import AppLayout from "../components/AppLayout.jsx";
import { getToday } from "../utils/date.js";

const slots = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner"
];

export default function Readings() {

  
    const [readings, setReadings] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const [form, setForm] = useState({
        reading_date: getToday(),
        time_slot: "Morning",
        glucose_value: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const busy = saving || deletingId !== null;

    async function loadReadings() {
        try {
            const response = await api.get("/readings");
            setReadings(response.data.readings);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load readings."
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReadings();
    }, []);


    function handleChange(e) {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    }

    function resetForm() {

        setEditingId(null);

        setForm({
            reading_date: getToday(),
            time_slot: "Morning",
            glucose_value: ""
        });
    }

    function handleEdit(reading) {

    setEditingId(reading.id);

    setForm({
        reading_date: reading.reading_date,
        time_slot: reading.time_slot,
        glucose_value: String(reading.glucose_value)
    });

    setError("");
    setSuccess("");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}
    function resetForm() {

    setEditingId(null);

    setForm({
        reading_date: getToday(),
        time_slot: "Morning",
        glucose_value: ""
           });
   }
    function cancelEdit() {

        resetForm();
        setError("");
        setSuccess("");
    }

    async function handleDelete(id) {

        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setDeletingId(id);

        try {

            await api.delete(`/readings/${id}`);

            if (editingId === id) {
                resetForm();
            }

            setSuccess("Reading deleted successfully!");

            await loadReadings();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete reading."
            );

        } finally {
            setDeletingId(null);
        }
    }

    async function handleSubmit(e) {

    e.preventDefault();
    console.log("Editing ID:", editingId);
    console.log("Form data:", form);

    setError("");
    setSuccess("");

    const glucose = Number(form.glucose_value);

    if (
        form.glucose_value.trim() === "" ||
        !Number.isInteger(glucose) ||
        glucose < 40 ||
        glucose > 600
    ) {
        setError(
            "Glucose must be a whole number between 40 and 600."
        );
        return;
    }

    setSaving(true);

    try {

        const payload = {
            reading_date: form.reading_date,
            time_slot: form.time_slot,
            glucose_value: glucose
        };

        if (editingId !== null) {

    await api.put(
        `/readings/${editingId}`,
        payload
    );

    setSuccess("Reading updated successfully!");

} else {

    await api.post("/readings", payload);

    setSuccess("Reading added successfully!");
}

resetForm();

await loadReadings();
    } catch (err) {

        setError(
            err.response?.data?.message ||
            "Unable to save reading."
        );

    } finally {
        setSaving(false);
    }
}
    return (
        <AppLayout>

            <header className="page-header">

                <div>
                    <p className="page-date">
                        YOUR WELLNESS JOURNEY
                    </p>

                    <h1>My Readings</h1>
                </div>

            </header>

            <div className="readings-grid">

              

                <section className="dashboard-panel">

                    <h3>
                        {editingId !== null
                            ? "Edit glucose reading"
                            : "Add glucose reading"}
                    </h3>

                    <p className="panel-subtitle">
                        {editingId !== null
                            ? "Update your recorded measurement."
                            : "Record your blood glucose measurement."}
                    </p>

                    <form
                        className="reading-form"
                        onSubmit={handleSubmit}
                    >

                        {error && (
                            <div
                                className="error-message"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        {success && (
                            <div
                                className="success-message"
                                role="status"
                            >
                                {success}
                            </div>
                        )}

                        <div className="form-group">

                            <label htmlFor="reading_date">
                                Reading date
                            </label>

                            <input
                                id="reading_date"
                                type="date"
                                name="reading_date"
                                value={form.reading_date}
                                max={getToday()}
                                onChange={handleChange}
                                disabled={busy}
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>Time slot</label>

                            <div className="slot-options">

                                {slots.map(slot => (
                                    <button
                                        key={slot}
                                        type="button"
                                        disabled={busy}
                                        aria-pressed={
                                            form.time_slot === slot
                                        }
                                        className={
                                            `slot-option ${
                                                form.time_slot === slot
                                                    ? "selected"
                                                    : ""
                                            }`
                                        }
                                        onClick={() =>
                                            setForm(previous => ({
                                                ...previous,
                                                time_slot: slot
                                            }))
                                        }
                                    >
                                        {slot}
                                    </button>
                                ))}

                            </div>

                        </div>


                        <div className="form-group">

                            <label htmlFor="glucose_value">
                                Glucose value (mg/dL)
                            </label>

                            <input
                                id="glucose_value"
                                type="number"
                                name="glucose_value"
                                value={form.glucose_value}
                                onChange={handleChange}
                                placeholder="Enter glucose value"
                                min="40"
                                max="600"
                                step="1"
                                disabled={busy}
                                required
                            />

                        </div>


                        <div className="form-actions">

    <button
        type="submit"
        className="btn-primary action-button"
        disabled={saving || deletingId !== null}
    >

        {editingId !== null
            ? <Save size={19} />
            : <Plus size={19} />}

        {saving
            ? "Saving..."
            : editingId !== null
                ? "Save changes"
                : "Save reading"}

    </button>

    {editingId !== null && (
        <button
            type="button"
            className="btn-secondary"
            onClick={cancelEdit}
            disabled={saving || deletingId !== null}
        >
            <X size={18} />
            Cancel
        </button>
    )}

</div>
                    </form>

                </section>

                <section className="dashboard-panel">

                    <h3>Reading history</h3>

                    <p className="panel-subtitle">
                        Your previously recorded measurements
                    </p>

                    {loading ? (

                        <p>Loading readings...</p>

                    ) : readings.length === 0 ? (

                        <div className="empty-state">
                            <HeartPulse size={40} />
                            <p>No readings recorded yet.</p>
                        </div>

                    ) : (

                        <div className="reading-history">

                            {readings.map(reading => (

                                <div
                                    className="history-item"
                                    key={reading.id}
                                >

                                    <div
                                        className={
                                            `slot-icon slot-${
                                                slots.indexOf(
                                                    reading.time_slot
                                                )
                                            }`
                                        }
                                    >
                                        <HeartPulse size={20} />
                                    </div>

                                    <div className="history-info">

                                        <strong>
                                            {reading.time_slot}
                                        </strong>

                                        <span>
                                            {reading.reading_date}
                                        </span>

                                    </div>

                                    <div className="history-value">

                                        <strong>
                                            {reading.glucose_value}
                                        </strong>

                                        <span>mg/dL</span>

                                    </div>
                                    <div className="history-actions">

                                    <button
                                        type="button"
                                        className="icon-button edit-button"
                                        title="Edit reading"
                                        aria-label="Edit reading"
                                        onClick={() => handleEdit(reading)}
                                        disabled={busy}
                                    >
                                        <Pencil size={17} />
                                    </button>

                                    <button
                                        type="button"
                                        className="icon-button delete-button"
                                        title="Delete reading"
                                        aria-label="Delete reading"
                                        onClick={() => handleDelete(reading.id)}
                                        disabled={busy}
                                    >
                                        <Trash2 size={17} />
                                    </button>

                                </div>
                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </div>

        </AppLayout>
    );
}