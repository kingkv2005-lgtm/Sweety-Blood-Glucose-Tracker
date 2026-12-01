import express from "express";
import authRoutes from "./routes/authRoutes.js";
import readingRoutes from "./routes/readingsRoutes.js";
import reportsRoutes from "./routes/reportsRoutes.js";
import cors from "cors";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportsRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to Sweety API");
});

export default app;