import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardList,
    Plus,
    HeartPulse
} from "lucide-react";

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import api from "../api/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import AppLayout from "../components/AppLayout.jsx";
import { getToday } from "../utils/date.js";

export default function Dashboard() {

    const { user, logout } = useAuth();

    const [daily, setDaily] = useState(null);
    const [monthly, setMonthly] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const today = getToday();

    useEffect(() => {

        async function loadDashboard() {

            try {

                const [dailyResponse, monthlyResponse] =
                    await Promise.all([
                        api.get("/reports/daily", {
                            params: { date: today }
                        }),
                        api.get("/reports/mtd", {
                            params: { date: today }
                        })
                    ]);

                setDaily(dailyResponse.data);
                setMonthly(monthlyResponse.data);

            } catch (err) {

                if (err.response?.status === 401) {
                    logout();
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard."
                );

            } finally {
                setLoading(false);
            }
        }

        loadDashboard();

    }, [today]);

    const summary = daily?.summary;

    const count = summary?.count ?? 0;

    const slots = [
        "Morning",
        "After breakfast",
        "After lunch",
        "After dinner"
    ];

    const stats = [
        {
            label: "Average glucose",
            value: summary?.average ?? "—",
            unit: "mg/dL",
            icon: Activity,
            color: "purple"
        },
        {
            label: "Highest",
            value: summary?.highest ?? "—",
            unit: "mg/dL",
            icon: TrendingUp,
            color: "pink"
        },
        {
            label: "Lowest",
            value: summary?.lowest ?? "—",
            unit: "mg/dL",
            icon: TrendingDown,
            color: "blue"
        },
        {
            label: "Readings",
            value: `${count}/4`,
            unit: "Recorded today",
            icon: ClipboardList,
            color: "mint"
        }
    ];

    return (
        <AppLayout>

            <header className="page-header">

                <div>
                    <p className="page-date">
                        {new Date().toLocaleDateString("en-IN", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            timeZone: "Asia/Kolkata"
                        })}
                    </p>

                    <h1>Your health dashboard</h1>
                </div>

                <Link
                    to="/readings"
                    className="btn-primary action-button"
                >
                    <Plus size={20} />
                    Add reading
                </Link>

            </header>

            {loading ? (
                <div className="dashboard-panel">
                    Loading your dashboard...
                </div>
            ) : error ? (
                <div className="error-message">
                    {error}
                </div>
            ) : (
                <>

                    <section className="welcome-banner">

                        <div>
                            <p className="welcome-tag">
                                YOUR WELLNESS JOURNEY
                            </p>

                            <h2>Hello, {user?.name?.split(" ")[0]}!</h2>

                            <p>
                                Track your glucose.
                                Discover your patterns.
                            </p>
                        </div>

                        <div
                            className="progress-ring"
                            style={{
                                "--progress": `${count / 4 * 100}%`
                            }}
                        >
                            <div className="progress-inner">
                                <strong>{count}/4</strong>
                                <span>Today</span>
                            </div>
                        </div>

                    </section>

                    <section className="stats-grid">

                        {stats.map(({
                            label,
                            value,
                            unit,
                            icon: Icon,
                            color
                        }) => (
                            <article
                                key={label}
                                className={`stat-card ${color}`}
                            >
                                <div className="stat-heading">
                                    <span>{label}</span>
                                    <Icon size={23} />
                                </div>

                                <h2>{value}</h2>
                                <p>{unit}</p>

                            </article>
                        ))}

                    </section>

                    <section className="dashboard-grid">

                        <article className="dashboard-panel">

                            <h3>Glucose trends</h3>
                            <p className="panel-subtitle">
                                Daily average · Month to date
                            </p>

                            {monthly?.chart_data?.length > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height={280}
                                >

                                    <AreaChart
                                        data={monthly.chart_data}
                                    >

                                        <defs>
                                            <linearGradient
                                                id="glucoseGradient"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#a855f7"
                                                    stopOpacity={0.35}
                                                />
                                                <stop
                                                    offset="100%"
                                                    stopColor="#ec4899"
                                                    stopOpacity={0.02}
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            strokeDasharray="4 4"
                                            stroke="#ede9f4"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="reading_date"
                                            tickFormatter={
                                                date => date.slice(5)
                                            }
                                            tick={{ fontSize: 11 }}
                                        />

                                        <YAxis
                                            tick={{ fontSize: 11 }}
                                        />

                                        <Tooltip
                                            formatter={value => [
                                                `${value} mg/dL`,
                                                "Average"
                                            ]}
                                        />

                                        <Area
                                            type="linear"
                                            dataKey="average"
                                            stroke="#a855f7"
                                            strokeWidth={3}
                                            fill="url(#glucoseGradient)"
                                            dot={{ r: 4 }}
                                            connectNulls={false}
                                        />

                                    </AreaChart>

                                </ResponsiveContainer>

                            ) : (
                                <div className="empty-state">
                                    <Activity size={40} />
                                    <p>No glucose readings this month.</p>
                                    <span>Add a reading to see your trends.</span>
                                </div>
                            )}

                        </article>

                        <article className="dashboard-panel">

                            <h3>Today's readings</h3>

                            <p className="panel-subtitle">
                                Your four daily time slots
                            </p>

                            <div className="daily-slots">

                                {slots.map((slot, index) => {

                                    const reading =
                                        daily?.chart_data?.find(
                                            item => item.time_slot === slot
                                        );

                                    return (
                                        <div
                                            className="daily-slot"
                                            key={slot}
                                        >
                                            <div
                                                className={`slot-icon slot-${index}`}
                                            >
                                                <HeartPulse size={19} />
                                            </div>

                                            <div className="slot-info">
                                                <strong>{slot}</strong>
                                                <span>
                                                    {reading
                                                        ? "Recorded"
                                                        : "Not recorded"}
                                                </span>
                                            </div>

                                            <strong>
                                                {reading?.glucose_value ?? "—"}
                                            </strong>
                                        </div>
                                    );
                                })}

                            </div>

                            <Link
                                to="/readings"
                                className="view-link"
                            >
                                Manage readings →
                            </Link>

                        </article>

                    </section>

                </>
            )}

        </AppLayout>
    );
}