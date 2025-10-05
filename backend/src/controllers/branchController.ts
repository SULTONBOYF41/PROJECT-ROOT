import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getBranches } from '../services/branchService';

export const listBranches = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getBranches();
  res.json({ success: true, data });
});
