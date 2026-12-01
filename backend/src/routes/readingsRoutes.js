import express from "express";

import { authenticate } from "../middleware/authMiddleware.js";

import {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReadings
} from "../controllers/readingsController.js";

const router = express.Router();

router.post("/", authenticate, createReading);

router.get("/", authenticate, getReadings);

router.get("/:id", authenticate, getReadingById);

router.put("/:id", authenticate, updateReading);

router.delete("/:id", authenticate, deleteReadings);

export default router;