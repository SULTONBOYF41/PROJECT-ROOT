import { z } from 'zod';
import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePagination } from '../utils/pagination';
import { AppError } from '../utils/errors';
import { getUserById, getUsers } from '../services/userService';

const listUsersQuerySchema = z.object({
  search: z.string().min(1).optional(),
  branchId: z.string().uuid().optional(),
  role: z.enum(['customer', 'admin', 'manager']).optional(),
  source: z.enum(['in_store', 'website', 'mobile_app', 'telegram', 'other']).optional(),
  page: z.string().optional(),
  pageSize: z.string().optional()
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const parsedQuery = listUsersQuerySchema.parse(req.query);
  const pagination = parsePagination(parsedQuery);

  const users = await getUsers({
    search: parsedQuery.search,
    branchId: parsedQuery.branchId,
    role: parsedQuery.role,
    source: parsedQuery.source,
    page: pagination.page,
    pageSize: pagination.pageSize
  });

  res.json({ success: true, data: users });
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const paramsSchema = z.object({ id: z.string().uuid() });
  const { id } = paramsSchema.parse(req.params);

  const user = await getUserById(id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({ success: true, data: user });
});
