import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

export default function Register() {

    const { register, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleChange(e) {

        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(e) {

        e.preventDefault();
        setError("");
        setSuccess("");

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {

            await register(
                form.name,
                form.email,
                form.password
            );

            setSuccess("Account created successfully! You can now sign in.");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <AuthLayout>

            <div className="auth-heading">
                <span className="auth-tag">START YOUR JOURNEY</span>
                <h1>Create your account</h1>
                <p>Take the first step towards better glucose tracking.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="success-message" role="status">
                        {success}
                    </div>
                )}

                <div className="form-group">

                    <label htmlFor="name">Full name</label>

                    <div className="input-wrapper">
                        <User size={19} />

                        <input
                            id="name"
                            name="name"
                            placeholder="Enter your name"
                            value={form.name}
                            onChange={handleChange}
                            autoComplete="name"
                            maxLength={100}
                            required
                        />
                    </div>

                </div>

                <div className="form-group">

                    <label htmlFor="email">Email address</label>

                    <div className="input-wrapper">
                        <Mail size={19} />

                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            maxLength={255}
                            required
                        />
                    </div>

                </div>

                <div className="form-group">

                    <label htmlFor="password">Password</label>

                    <div className="input-wrapper">
                        <Lock size={19} />

                        <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Minimum 8 characters"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                    </div>

                </div>

                <div className="form-group">

                    <label htmlFor="confirmPassword">
                        Confirm password
                    </label>

                    <div className="input-wrapper">
                        <Lock size={19} />

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            placeholder="Re-enter your password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                </div>

                {success ? (
                    <button
                        type="button"
                        className="btn-primary auth-submit"
                        onClick={() => navigate("/login")}
                    >
                        Continue to login
                        <ArrowRight size={19} />
                    </button>
                ) : (
                    <button
                        type="submit"
                        className="btn-primary auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create account"}
                        {!loading && <ArrowRight size={19} />}
                    </button>
                )}

            </form>

            <p className="auth-switch">
                Already have an account? <Link to="/login">Sign in</Link>
            </p>

        </AuthLayout>
    );
}