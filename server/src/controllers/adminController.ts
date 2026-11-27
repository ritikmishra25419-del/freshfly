import { Response } from "express";
import prisma from "../config/prisma";
import type { AuthRequest } from "../middleware/authMiddleware";

export const getAdminStats = async (req: AuthRequest, res: Response) => {
  try {
    const [users, freshers, clients, mentors, suspended, posts, jobs, applications] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: { name: "FRESHER" } } }),
        prisma.user.count({ where: { role: { name: "CLIENT" } } }),
        prisma.user.count({ where: { role: { name: "MENTOR" } } }),
        prisma.user.count({ where: { suspended: true } }),
        prisma.post.count(),
        prisma.job.count(),
        prisma.application.count(),
      ]);

    res.json({ users, freshers, clients, mentors, suspended, posts, jobs, applications });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const getAdminUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { search, role } = req.query;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: String(search) } },
        { email: { contains: String(search) } },
      ];
    }
    if (role && role !== "ALL") {
      where.role = { name: String(role) };
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        suspended: true,
        emailVerified: true,
        createdAt: true,
        role: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    res.json({ users: users.map(u => ({ ...u, role: u.role.name })) });
  } catch (err) {
    console.error("Admin users error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const setUserSuspended = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { suspended } = req.body;

    if (typeof suspended !== "boolean") {
      return res.status(400).json({ message: "suspended must be true or false." });
    }
    if (id === req.userId) {
      return res.status(400).json({ message: "You can't suspend your own account." });
    }

    const target = await prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!target) return res.status(404).json({ message: "User not found." });
    if (target.role.name === "ADMIN") {
      return res.status(400).json({ message: "Admin accounts can't be suspended here." });
    }

    await prisma.user.update({ where: { id }, data: { suspended } });

    res.json({ message: suspended ? "User suspended." : "User reactivated." });
  } catch (err) {
    console.error("Suspend user error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const getAdminPosts = async (req: AuthRequest, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        user: { select: { id: true, name: true } },
        comments: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    res.json({ posts });
  } catch (err) {
    console.error("Admin posts error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const adminDeletePost = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ message: "Post not found." });

    await prisma.reaction.deleteMany({ where: { postId: id } });
    await prisma.comment.deleteMany({ where: { postId: id } });
    await prisma.post.delete({ where: { id } });

    res.json({ message: "Post deleted." });
  } catch (err) {
    console.error("Admin delete post error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const adminDeleteComment = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    const comment = await prisma.comment.findUnique({ where: { id } });
    if (!comment) return res.status(404).json({ message: "Comment not found." });

    await prisma.comment.delete({ where: { id } });

    res.json({ message: "Comment deleted." });
  } catch (err) {
    console.error("Admin delete comment error:", err);
    res.status(500).json({ message: "Something went wrong." });
  }
};