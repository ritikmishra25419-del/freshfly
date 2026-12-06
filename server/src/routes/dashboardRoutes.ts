import { Router } from "express";
import { getFresherDashboard } from "../controllers/dashboardController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/fresher", requireAuth, getFresherDashboard);

export default router;