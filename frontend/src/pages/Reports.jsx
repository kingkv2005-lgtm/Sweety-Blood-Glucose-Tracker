    import { useEffect, useState } from "react";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardList,
    CalendarDays,
    ChartNoAxesCombined
} from "lucide-react";

import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import api from "../api/api.js";
import AppLayout from "../components/AppLayout.jsx";
import { getToday } from "../utils/date.js";

const reportTypes = [
    { value: "daily", label: "Daily" },
    { value: "mtd", label: "Month to date" },
    { value: "monthly", label: "Previous month" }
];

const slots = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner"
];

// INCLUDE MISSING DATES AND TIME SLOTS

function prepareChartData(report, type) {

    if (!report) return [];

    if (type === "daily") {

        return slots.map(slot => {

            const reading = report.chart_data.find(
                item => item.time_slot === slot
            );

            return {
                time_slot: slot,
                glucose_value:
                    reading?.glucose_value ?? null
            };
        });
    }

    const readingsByDate = new Map(
        report.chart_data.map(item => [
            item.reading_date,
            item
        ])
    );

    const result = [];

    const current = new Date(
        report.start_date + "T00:00:00Z"
    );

    const end = new Date(
        report.end_date + "T00:00:00Z"
    );

    while (current <= end) {

        const date = current
            .toISOString()
            .slice(0, 10);

        const reading = readingsByDate.get(date);

        result.push({
            reading_date: date,
            average: reading?.average ?? null,
            highest: reading?.highest ?? null,
            lowest: reading?.lowest ?? null,
            count: reading?.count ?? 0
        });

        current.setUTCDate(
            current.getUTCDate() + 1
        );
    }

    return result;
}

export default function Reports() {

    // STATE MANAGEMENT

    const [reportType, setReportType] =
        useState("daily");

    const [selectedDate, setSelectedDate] =
        useState(getToday());

    const [report, setReport] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    // FETCH REPORT FROM BACKEND

    useEffect(() => {

        const controller = new AbortController();

        async function loadReport() {

            setLoading(true);
            setError("");
            setReport(null);

            try {

                const response = await api.get(
                    `/reports/${reportType}`,
                    {
                        params: {
                            date: selectedDate
                        },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setReport(response.data);
                }

            } catch (err) {

                if (!controller.signal.aborted) {

                    setError(
                        err.response?.data?.message ||
                        "Unable to load report."
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        if (selectedDate) {
            loadReport();
        } else {
            setReport(null);
            setLoading(false);
            setError("Please select a report date.");
        }

        return () => controller.abort();

    }, [reportType, selectedDate]);

    // SUMMARY STATISTICS

    const summary = report?.summary;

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
            label: "Total readings",
            value: summary?.count ?? 0,
            unit: "Measurements",
            icon: ClipboardList,
            color: "mint"
        }
    ];

    const chartData = prepareChartData(
        report,
        reportType
    );

    const chartTitle =
        reportType === "daily"
            ? "Daily glucose pattern"
            : reportType === "mtd"
                ? "Month-to-date glucose trend"
                : "Previous month glucose trend";

    // USER INTERFACE

    return (
        <AppLayout>

            <header className="page-header">

                <div>
                    <p className="page-date">
                        YOUR WELLNESS JOURNEY
                    </p>

                    <h1>Glucose Reports</h1>

                    <p className="report-description">
                        Understand your glucose patterns
                        over time.
                    </p>
                </div>

            </header>

            {/* REPORT FILTERS */}

            <section className="dashboard-panel report-filters">

                <div className="report-tabs">

                    {reportTypes.map(type => (

                        <button
                            key={type.value}
                            type="button"
                            aria-pressed={
                                reportType === type.value
                            }
                            className={
                                `report-tab ${
                                    reportType === type.value
                                        ? "active"
                                        : ""
                                }`
                            }
                            onClick={() =>
                                setReportType(type.value)
                            }
                        >
                            {type.label}
                        </button>

                    ))}

                </div>

                <div className="report-date-control">

                    <label htmlFor="report-date">
                        <CalendarDays size={17} />
                        Report date
                    </label>

                    <input
                        id="report-date"
                        type="date"
                        value={selectedDate}
                        max={getToday()}
                        onChange={e =>
                            setSelectedDate(e.target.value)
                        }
                    />

                </div>

            </section>

            {/* LOADING AND ERROR STATES */}

            {loading ? (

                <div className="dashboard-panel">
                    Loading your report...
                </div>

            ) : error ? (

                <div
                    className="error-message"
                    role="alert"
                >
                    {error}
                </div>

            ) : report && (

                <>

                    {/* REPORT PERIOD */}

                    <div className="report-period">

                        <CalendarDays size={17} />

                        <span>
                            Report period:
                            {" "}
                            {report.start_date}

                            {report.start_date !==
                                report.end_date && (
                                <> to {report.end_date}</>
                            )}
                        </span>

                    </div>

                    {/* SUMMARY CARDS */}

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

                    {/* REPORT CHART */}

                    <section className="dashboard-panel report-chart">

                        <h3>{chartTitle}</h3>

                        <p className="panel-subtitle">
                            Blood glucose measurements
                            (mg/dL)
                        </p>

                        {summary?.count > 0 ? (

                            <ResponsiveContainer
                                width="100%"
                                height={350}
                            >

                                {reportType === "daily" ? (

                                    <BarChart data={chartData}>

                                        <defs>
                                            <linearGradient
                                                id="reportGradient"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#9333ea"
                                                />
                                                <stop
                                                    offset="100%"
                                                    stopColor="#ec4899"
                                                />
                                            </linearGradient>
                                        </defs>

                                        <CartesianGrid
                                            strokeDasharray="4 4"
                                            stroke="#ede9f4"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="time_slot"
                                            tick={{ fontSize: 11 }}
                                            interval={0}
                                        />

                                        <YAxis
                                            tick={{ fontSize: 12 }}
                                        />

                                        <Tooltip
                                            formatter={value => [
                                                `${value} mg/dL`,
                                                "Glucose"
                                            ]}
                                        />

                                        <Bar
                                            dataKey="glucose_value"
                                            fill="url(#reportGradient)"
                                            radius={[8, 8, 0, 0]}
                                            maxBarSize={70}
                                        />

                                    </BarChart>

                                ) : (

                                    <LineChart data={chartData}>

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
                                            minTickGap={20}
                                        />

                                        <YAxis
                                            tick={{ fontSize: 12 }}
                                        />

                                        <Tooltip
                                            formatter={(value, name) => [
                                                `${value} mg/dL`,
                                                name
                                            ]}
                                        />

                                        <Legend />

                                        <Line
                                            type="linear"
                                            dataKey="average"
                                            name="Average"
                                            stroke="#9333ea"
                                            strokeWidth={3}
                                            dot={{ r: 4 }}
                                            connectNulls={false}
                                        />

                                        {reportType === "monthly" && (

                                            <>

                                                <Line
                                                    type="linear"
                                                    dataKey="highest"
                                                    name="Highest"
                                                    stroke="#ec4899"
                                                    strokeWidth={2}
                                                    dot={{ r: 3 }}
                                                    connectNulls={false}
                                                />

                                                <Line
                                                    type="linear"
                                                    dataKey="lowest"
                                                    name="Lowest"
                                                    stroke="#0ea5e9"
                                                    strokeWidth={2}
                                                    dot={{ r: 3 }}
                                                    connectNulls={false}
                                                />

                                            </>

                                        )}

                                    </LineChart>

                                )}

                            </ResponsiveContainer>

                        ) : (

                            <div className="empty-state">

                                <ChartNoAxesCombined size={44} />

                                <p>
                                    No readings for this period.
                                </p>

                                <span>
                                    Select another date or
                                    add glucose readings.
                                </span>

                            </div>

                        )}

                    </section>

                    {/* DETAILED REPORT TABLE */}

                    <section className="dashboard-panel report-details">

                        <h3>
                            {reportType === "daily"
                                ? "Reading breakdown"
                                : "Daily breakdown"}
                        </h3>

                        <p className="panel-subtitle">
                            Detailed measurements for
                            the selected period
                        </p>

                        <div className="report-table-wrapper">

                            <table className="report-table">

                                <thead>

                                    {reportType === "daily" ? (

                                        <tr>
                                            <th>Time slot</th>
                                            <th>Glucose (mg/dL)</th>
                                            <th>Status</th>
                                        </tr>

                                    ) : (

                                        <tr>
                                            <th>Date</th>
                                            <th>Average</th>
                                            <th>Highest</th>
                                            <th>Lowest</th>
                                            <th>Readings</th>
                                        </tr>

                                    )}

                                </thead>

                                <tbody>

                                    {chartData.map(item => (

                                        reportType === "daily" ? (

                                            <tr key={item.time_slot}>

                                                <td>
                                                    {item.time_slot}
                                                </td>

                                                <td>
                                                    {item.glucose_value
                                                        ?? "—"}
                                                </td>

                                                <td>
                                                    <span
                                                        className={
                                                            item.glucose_value !== null
                                                                ? "report-status recorded"
                                                                : "report-status missing"
                                                        }
                                                    >
                                                        {item.glucose_value !== null
                                                            ? "Recorded"
                                                            : "Not recorded"}
                                                    </span>
                                                </td>

                                            </tr>

                                        ) : (

                                            <tr key={item.reading_date}>

                                                <td>
                                                    {item.reading_date}
                                                </td>

                                                <td>
                                                    {item.average ?? "—"}
                                                </td>

                                                <td>
                                                    {item.highest ?? "—"}
                                                </td>

                                                <td>
                                                    {item.lowest ?? "—"}
                                                </td>

                                                <td>
                                                    {item.count}
                                                </td>

                                            </tr>

                                        )

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </>

            )}

        </AppLayout>
    );
}