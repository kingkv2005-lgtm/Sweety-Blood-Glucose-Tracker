import pool from '../config/db.js';
function isValidDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        value.startsWith("0000")
    ) {
        return false;
    }

    const date = new Date(value);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}
function formatStats(row) {
    return {
        highest: row.highest === null ? null : Number(row.highest),
        lowest: row.lowest === null ? null : Number(row.lowest),
        average: row.average === null ? null : Number(row.average),
        count: Number(row.count)
    };
}
async function generateReport(req, res, reportType) {
    try {
        const userId = req.user.id;
        const selectedDate = req.query.date;
        if (!isValidDate(selectedDate)) {
            return res.status(400).json({
                message: "Invalid date. Use YYYY-MM-DD format"
            });
        }

        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (selectedDate > today) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        }
        const rangeResult = await pool.query(
            `SELECT
                CASE
                    WHEN $2 = 'daily'
                        THEN $1::date
                    WHEN $2 = 'mtd'
                        THEN DATE_TRUNC('month', $1::date)::date
                    WHEN $2 = 'monthly'
                        THEN (
                            DATE_TRUNC('month', $1::date)
                            - INTERVAL '1 month'
                        )::date
                END AS start_date,

                CASE
                    WHEN $2 = 'monthly'
                        THEN (
                            DATE_TRUNC('month', $1::date)
                            - INTERVAL '1 day'
                        )::date
                    ELSE $1::date
                END AS end_date`,
            [selectedDate, reportType]
        );

        const { start_date, end_date } = rangeResult.rows[0];
        const statsResult = await pool.query(
            `SELECT
                MAX(glucose_value) AS highest,
                MIN(glucose_value) AS lowest,
                ROUND(AVG(glucose_value), 1) AS average,
                COUNT(*) AS count
             FROM readings
             WHERE user_id = $1
             AND reading_date BETWEEN $2 AND $3`,
            [userId, start_date, end_date]
        );

        const summary = formatStats(statsResult.rows[0]);

        let chartData;

        if (reportType === "daily") {
            const result = await pool.query(
                `SELECT
                    id,
                    reading_date,
                    time_slot,
                    glucose_value
                 FROM readings
                 WHERE user_id = $1
                 AND reading_date = $2
                 ORDER BY CASE time_slot
                    WHEN 'Morning' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                 END`,
                [userId, selectedDate]
            );

            chartData = result.rows;

        } else {
                const result = await pool.query(
                `SELECT
                    reading_date,
                    MAX(glucose_value) AS highest,
                    MIN(glucose_value) AS lowest,
                    ROUND(AVG(glucose_value), 1) AS average,
                    COUNT(*) AS count
                 FROM readings
                 WHERE user_id = $1
                 AND reading_date BETWEEN $2 AND $3
                 GROUP BY reading_date
                 ORDER BY reading_date ASC`,
                [userId, start_date, end_date]
            );

            chartData = result.rows.map(row => ({
                reading_date: row.reading_date,
                ...formatStats(row)
            }));
        }

        return res.status(200).json({
            report_type: reportType,
            start_date,
            end_date,
            summary,
            chart_data: chartData
        });

    } catch (error) {
        console.error("Report error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}
export async function getDailyReport(req, res) {
    return generateReport(req, res, "daily");
}
export async function getMTDReport(req, res) {
    return generateReport(req, res, "mtd");
}
export async function getMonthlyReport(req, res) {
    return generateReport(req, res, "monthly");
}
