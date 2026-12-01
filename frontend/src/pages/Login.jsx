import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

export default function Login() {

    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {

            await login(email, password);
            navigate("/dashboard", { replace: true });

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to login. Please try again."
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
                <span className="auth-tag">YOUR WELLNESS SPACE</span>
                <h1>Welcome back!</h1>
                <p>Sign in to continue your wellness journey.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                <div className="form-group">

                    <label htmlFor="email">Email address</label>

                    <div className="input-wrapper">
                        <Mail size={19} />

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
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
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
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

                <button
                    type="submit"
                    className="btn-primary auth-submit"
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Sign in"}
                    {!loading && <ArrowRight size={19} />}
                </button>

            </form>

            <p className="auth-switch">
                New to Sweety? <Link to="/register">Create account</Link>
            </p>

        </AuthLayout>
    );
}