import pool from "../config/db.js";

const allowedSlots = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner"
];
export async function createReading(req, res) {
    try {
        const userId = req.user.id;

        const {
            reading_date,
            time_slot,
            glucose_value
        } = req.body ?? {};

        if (
            typeof reading_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
        ) {
            return res.status(400).json({
                message: "Invalid date format"
            });
        }

        const date = new Date(reading_date);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        }

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

              if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Glucose must be an integer between 40 and 600"
            });
        }

        // Insert reading into PostgreSQL
        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [userId, reading_date, time_slot, glucose_value]
        );

        return res.status(201).json({
            message: "Reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this date and time slot"
            });
        }

        console.error("Error occurred:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


export async function getReadings(req, res) {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT * FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, id DESC`,
            [userId]
        );

        return res.status(200).json({
            readings: result.rows
        });

    } catch (error) {
        console.error("Error occurred:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}



export async function getReadingById(req, res) {
    try {
        const userId = req.user.id;
        const readingId = Number(req.params.id);

        // Validate reading ID
        if (
            !Number.isInteger(readingId) ||
            readingId <= 0 ||
            readingId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        // Retrieve only the authenticated user's reading
        const result = await pool.query(
            `SELECT * FROM readings
             WHERE id = $1 AND user_id = $2`,
            [readingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Error occurred:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}
export async function updateReading(req, res) {
    try {
        const userId = req.user.id;
        const readingId = Number(req.params.id);

        const {
            reading_date,
            time_slot,
            glucose_value
        } = req.body ?? {};
        if (
            !Number.isInteger(readingId) ||
            readingId <= 0 ||
            readingId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }
                 if (
            typeof reading_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
        ) {
            return res.status(400).json({
                message: "Invalid date format"
            });
        }

        const date = new Date(reading_date);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        } 
        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Glucose must be an integer between 40 and 600"
            });
        }
        const result= await pool.query(
           `UPDATE readings
           SET reading_date=$1,
               time_slot=$2,
               glucose_value=$3,
               updated_at=NOW()
            WHERE id=$4 AND user_id=$5
            RETURNING *`,
            [
                reading_date,
                time_slot,
                glucose_value,
                readingId,
                userId
            ]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    }catch(error){
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this date and time slot"
            });
        }

        console.error("Error occurred:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}
export async function deleteReadings(req, res) {
    try {
        const userId = req.user.id;
        const readingId = Number(req.params.id);

        if (
            !Number.isInteger(readingId) ||
            readingId <= 0 ||
            readingId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [readingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        console.error("Error occurred:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}
