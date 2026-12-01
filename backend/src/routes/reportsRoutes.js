import express from "express";

import { authenticate } from "../middleware/authMiddleware.js";

import {
    getDailyReport,
    getMTDReport,
    getMonthlyReport
} from "../controllers/reportsController.js";

const router = express.Router();

router.get("/daily", authenticate, getDailyReport);
router.get("/mtd", authenticate, getMTDReport);
router.get("/monthly", authenticate, getMonthlyReport);

export default router;