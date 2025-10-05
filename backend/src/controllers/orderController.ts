import { z } from 'zod';
import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePagination } from '../utils/pagination';
import { AppError } from '../utils/errors';
import {
  getDashboardSummary,
  getOrderById,
  getOrders,
  getRecentNotifications,
  updateOrderStatus
} from '../services/orderService';

const listOrdersQuerySchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']).optional(),
  branchId: z.string().uuid().optional(),
  search: z.string().min(1).optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  source: z.enum(['in_store', 'website', 'mobile_app', 'telegram', 'other']).optional(),
  page: z.string().optional(),
  pageSize: z.string().optional()
});

export const listOrders = asyncHandler(async (req: Request, res: Response) => {
  const parsedQuery = listOrdersQuerySchema.parse(req.query);
  const pagination = parsePagination(parsedQuery);

  const orders = await getOrders({
    status: parsedQuery.status,
    branchId: parsedQuery.branchId,
    search: parsedQuery.search,
    dateFrom: parsedQuery.dateFrom,
    dateTo: parsedQuery.dateTo,
    source: parsedQuery.source,
    page: pagination.page,
    pageSize: pagination.pageSize
  });

  res.json({ success: true, data: orders });
});

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const paramsSchema = z.object({ id: z.string().uuid() });
  const { id } = paramsSchema.parse(req.params);

  const order = await getOrderById(id);

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  res.json({ success: true, data: order });
});

export const changeOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const paramsSchema = z.object({ id: z.string().uuid() });
  const bodySchema = z.object({
    status: z.enum(['pending', 'in_progress', 'completed', 'cancelled'])
  });

  const { id } = paramsSchema.parse(req.params);
  const { status } = bodySchema.parse(req.body);

  const order = await updateOrderStatus(id, status);

  res.json({ success: true, data: order });
});

export const dashboard = asyncHandler(async (req: Request, res: Response) => {
  const querySchema = z.object({ branchId: z.string().uuid().optional() });
  const { branchId } = querySchema.parse(req.query);

  const data = await getDashboardSummary(branchId);

  res.json({ success: true, data });
});

export const notifications = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getRecentNotifications();
  res.json({ success: true, data });
});
