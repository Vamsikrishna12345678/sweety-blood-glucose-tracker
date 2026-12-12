import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import Logo from "../components/Logo";

function Register() {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { user, loading } = useAuth();

    const navigate = useNavigate();

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        const {
            name,
            email,
            password,
            confirmPassword
        } = formData;

        if (!name.trim() || !email.trim() ||
            !password || !confirmPassword) {

            setError("All fields are required.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {

            setSubmitting(true);

            await api.post("/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password
            });

            navigate("/login", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <p className="text-center mt-5">Loading...</p>;
    }

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="auth-page">

            <div className="card auth-card shadow-sm">

                <div className="card-body p-4">

                    <div className="auth-watermark" aria-hidden="true">
                        <Logo size={300} />
                    </div>

                    <div className="auth-brand text-center mb-4">
                        <Logo size={64} />

                        <h1 className="brand-title">Sweety</h1>

                        <p className="brand-subtitle">
                            Blood Glucose Tracker
                        </p>
                    </div>

                    <h3 className="text-center mb-4">
                        Create an account
                    </h3>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">

                            <label htmlFor="name" className="form-label">
                                Full name
                            </label>

                            <input
                                id="name"
                                type="text"
                                name="name"
                                className="form-control"
                                placeholder="Enter your name"
                                value={formData.name}
                                onChange={handleChange}
                                autoComplete="name"
                                maxLength={100}
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label htmlFor="email" className="form-label">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                className="form-control"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                maxLength={255}
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label htmlFor="password" className="form-label">
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                name="password"
                                className="form-control"
                                placeholder="Minimum 8 characters"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label htmlFor="confirmPassword" className="form-label">
                                Confirm password
                            </label>

                            <input
                                id="confirmPassword"
                                type="password"
                                name="confirmPassword"
                                className="form-control"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                        </div>

                        <button
                            type="submit"
                            className="btn btn-sweety w-100"
                            disabled={submitting}
                        >
                            {submitting ? "Registering..." : "Register"}
                        </button>

                    </form>

                    <p className="text-center mt-3 mb-0">
                        Already have an account?{" "}
                        <Link to="/login">Login</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;