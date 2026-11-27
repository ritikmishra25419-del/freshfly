import { Router } from "express";
import {
  getAdminStats,
  getAdminUsers,
  setUserSuspended,
  getAdminPosts,
  adminDeletePost,
  adminDeleteComment,
} from "../controllers/adminController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireAdmin } from "../middleware/adminMiddleware";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/stats", getAdminStats);
router.get("/users", getAdminUsers);
router.put("/users/:id/suspend", setUserSuspended);
router.get("/posts", getAdminPosts);
router.delete("/posts/:id", adminDeletePost);
router.delete("/comments/:id", adminDeleteComment);

export default router;