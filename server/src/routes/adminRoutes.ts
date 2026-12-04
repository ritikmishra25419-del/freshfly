import { Router } from "express";
import {
  getAdminStats,
  getAdminUsers,
  setUserSuspended,
  getAdminPosts,
  adminDeletePost,
  adminDeleteComment,
} from "../controllers/adminController";
import {
  getReports,
  resolveReport,
  getFeedback,
  setFeedbackHandled,
} from "../controllers/adminModerationController";
import { getMetrics } from "../controllers/adminMetricsController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireAdmin } from "../middleware/adminMiddleware";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/stats", getAdminStats);
router.get("/metrics", getMetrics);
router.get("/users", getAdminUsers);
router.put("/users/:id/suspend", setUserSuspended);
router.get("/posts", getAdminPosts);
router.delete("/posts/:id", adminDeletePost);
router.delete("/comments/:id", adminDeleteComment);
router.get("/reports", getReports);
router.put("/reports/:id/resolve", resolveReport);
router.get("/feedback", getFeedback);
router.put("/feedback/:id/handled", setFeedbackHandled);

export default router;