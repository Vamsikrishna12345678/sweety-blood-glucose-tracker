import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import useAuth from "../context/useAuth";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { login, user, loading } = useAuth();

    const navigate = useNavigate();

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        if (!email.trim() || !password) {
            setError("Email and password are required.");
            return;
        }

        try {
            setSubmitting(true);

            await login(email.trim(), password);

            navigate("/dashboard", { replace: true });

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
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

                    <h1 className="brand-title text-center">
                        Sweety
                    </h1>

                    <p className="text-center text-muted">
                        Blood Glucose Tracker
                    </p>

                    <h3 className="text-center mb-4">
                        Welcome back
                    </h3>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">

                            <label htmlFor="email" className="form-label">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                className="form-control"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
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
                                className="form-control"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />

                        </div>

                        <button
                            type="submit"
                            className="btn btn-sweety w-100"
                            disabled={submitting}
                        >
                            {submitting ? "Logging in..." : "Login"}
                        </button>

                    </form>

                    <p className="text-center mt-3 mb-0">
                        Don't have an account?{" "}
                        <Link to="/register">Register</Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;