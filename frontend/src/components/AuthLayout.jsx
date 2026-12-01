import { HeartPulse } from "lucide-react";

export default function AuthLayout({ children }) {
    return (
        <div className="auth-layout">
            
            <section className="auth-banner">

                <div className="auth-brand">
                    <HeartPulse size={32} />
                    <span>sweety.</span>
                </div>

                <div className="auth-banner-content">

                    <div className="brand-symbol">
                        <HeartPulse size={90} strokeWidth={1.5} />
                    </div>

                    <h1>
                        Healthier habits.
                        <br />
                        Sweeter days.
                    </h1>

                    <p>
                        Your personal glucose tracking companion.
                        Understand your patterns, one reading at a time.
                    </p>

                </div>

                <div className="auth-banner-footer">
                    Small steps. Meaningful progress...
                </div>

            </section>

            <section className="auth-form-section">
                <div className="auth-form-container">
                    {children}
                </div>
            </section>

        </div>
    );
}