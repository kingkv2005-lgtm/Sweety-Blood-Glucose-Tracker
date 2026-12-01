import express from "express";
import { registeruser,login } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();
router.post("/register",registeruser);
router.post("/login",login);
router.get("/test", authenticate, (req, res) => {
    return res.status(200).json({
        message: "Authentication successful",
        user: req.user
    });
});
export default router;

