import express from "express";
import { upgradeTenant } from "../controllers/tenantController.js";
import { authMiddleware, requireRole } from "../middleware/auth.js";

const router = express.Router();


router.post("/:slug/upgrade", authMiddleware, requireRole("ADMIN"), upgradeTenant);

export default router;
