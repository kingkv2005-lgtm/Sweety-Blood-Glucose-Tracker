import pool from "./src/config/db.js";
import bcrypt from "bcrypt";

const demoEmail = "demo@sweety.example";
const demoPassword = "SweetyDemo@123";

const slots = [
    "Morning",
    "After breakfast",
    "After lunch",
    "After dinner"
];

async function seedDatabase() {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Create demo user

        const hashedPassword = await bcrypt.hash(
            demoPassword,
            10
        );

        await client.query(
            `INSERT INTO users
             (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING`,
            [
                "Sweety Demo",
                demoEmail,
                hashedPassword
            ]
        );

        const userResult = await client.query(
            `SELECT id FROM users WHERE email = $1`,
            [demoEmail]
        );

        const userId = userResult.rows[0].id;

        // Generate sample readings

        let insertedCount = 0;

        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        for (let day = 29; day >= 0; day--) {

            const date = new Date(today + "T00:00:00Z");

            date.setUTCDate(date.getUTCDate() - day);

            const readingDate = date
                .toISOString()
                .slice(0, 10);

            for (let i = 0; i < slots.length; i++) {

                const glucoseValue =
                    85 + ((day * 7 + i * 13) % 65);

                const result = await client.query(
                    `INSERT INTO readings
                     (
                         user_id,
                         reading_date,
                         time_slot,
                         glucose_value
                     )
                     VALUES ($1, $2, $3, $4)
                     ON CONFLICT
                     (user_id, reading_date, time_slot)
                     DO NOTHING`,
                    [
                        userId,
                        readingDate,
                        slots[i],
                        glucoseValue
                    ]
                );

                insertedCount += result.rowCount;
            }
        }

        await client.query("COMMIT");

        console.log("Database seeded successfully!");
        console.log("New readings inserted:", insertedCount);
        console.log("Demo email:", demoEmail);

    } catch (error) {

        await client.query("ROLLBACK");

        console.error("Seeding failed:", error);

        process.exitCode = 1;

    } finally {

        client.release();

    }
}

seedDatabase()
    .catch(error => {
        console.error("Database connection failed:", error);
        process.exitCode = 1;
    })
    .finally(() => pool.end());