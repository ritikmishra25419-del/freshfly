import { Router } from "express";
import { getMyBadges, getUserBadges } from "../controllers/badgeController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/my", requireAuth, getMyBadges);
router.get("/user/:userId", requireAuth, getUserBadges);

export default router;