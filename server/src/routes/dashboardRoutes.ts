import { Router } from "express";
import { getFresherDashboard, getClientDashboard } from "../controllers/dashboardController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/fresher", requireAuth, getFresherDashboard);
router.get("/client", requireAuth, getClientDashboard);

export default router;