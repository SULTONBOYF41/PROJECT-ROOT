import { z } from "zod";
import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/errors";
import { getAdminProfileById, loginAdmin } from "../services/adminAuthService";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  const result = await loginAdmin(email, password);

  res.json({ success: true, data: result });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const adminId = req.user?.id;

  if (!adminId) {
    throw new AppError('Not authenticated', 401);
  }

  const profile = await getAdminProfileById(adminId);

  if (!profile) {
    throw new AppError('Profile not found', 404);
  }

  res.json({ success: true, data: profile });
});
