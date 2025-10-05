import { query } from '../db/pool';
import { AppError } from '../utils/errors';
import type { NotificationItem, Order, OrderItem, OrderStatus, PaginatedResult, Source } from '../types';

export interface OrderFilter {
  status?: OrderStatus;
  branchId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  source?: Source;
  page: number;
  pageSize: number;
}

export async function getOrders(filter: OrderFilter): Promise<PaginatedResult<Order>> {
  const conditions: string[] = [];
  const values: any[] = [];

  if (filter.status) {
    values.push(filter.status);
    conditions.push(`o.status = $${values.length}`);
  }

  if (filter.branchId) {
    values.push(filter.branchId);
    conditions.push(`o.branch_id = $${values.length}`);
  }

  if (filter.source) {
    values.push(filter.source);
    conditions.push(`o.source = $${values.length}`);
  }

  if (filter.search) {
    values.push(`%${filter.search}%`);
    const index = values.length;
    conditions.push(`(
      o.order_number ILIKE $${index}
      OR u.full_name ILIKE $${index}
      OR u.phone_number ILIKE $${index}
    )`);
  }

  if (filter.dateFrom) {
    values.push(filter.dateFrom);
    conditions.push(`o.created_at >= $${values.length}`);
  }

  if (filter.dateTo) {
    values.push(filter.dateTo);
    conditions.push(`o.created_at <= $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitParam = values.length + 1;
  const offsetParam = values.length + 2;

  const dataQuery = `
    SELECT
      o.id,
      o.order_number AS "orderNumber",
      o.user_id AS "userId",
      o.branch_id AS "branchId",
      o.status,
      o.source,
      o.total_amount AS "totalAmount",
      o.note,
      o.scheduled_for AS "scheduledFor",
      o.created_at AS "createdAt",
      o.updated_at AS "updatedAt",
      u.full_name AS "userName",
      b.name AS "branchName"
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN branches b ON b.id = o.branch_id
    ${whereClause}
    ORDER BY o.created_at DESC
    LIMIT $${limitParam} OFFSET $${offsetParam}
  `;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN branches b ON b.id = o.branch_id
    ${whereClause}
  `;

  const [dataResult, countResult] = await Promise.all([
    query<Order>(dataQuery, [...values, filter.pageSize, (filter.page - 1) * filter.pageSize]),
    query<{ total: number }>(countQuery, values)
  ]);

  return {
    data: dataResult.rows,
    total: countResult.rows[0]?.total ?? 0,
    page: filter.page,
    pageSize: filter.pageSize
  };
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const orderResult = await query<Order>(
    `
    SELECT
      o.id,
      o.order_number AS "orderNumber",
      o.user_id AS "userId",
      o.branch_id AS "branchId",
      o.status,
      o.source,
      o.total_amount AS "totalAmount",
      o.note,
      o.scheduled_for AS "scheduledFor",
      o.created_at AS "createdAt",
      o.updated_at AS "updatedAt",
      u.full_name AS "userName",
      b.name AS "branchName"
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN branches b ON b.id = o.branch_id
    WHERE o.id = $1
  `,
    [orderId]
  );

  const order = orderResult.rows[0];

  if (!order) {
    return null;
  }

  const itemsResult = await query<OrderItem>(
    `
    SELECT
      oi.id,
      oi.order_id AS "orderId",
      oi.product_id AS "productId",
      oi.quantity,
      oi.unit_price AS "unitPrice",
      p.name AS "productName"
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = $1
    ORDER BY oi.created_at
  `,
    [orderId]
  );

  order.items = itemsResult.rows;

  return order;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
  const result = await query<Order>(
    `
    UPDATE orders
    SET status = $2,
        updated_at = NOW()
    WHERE id = $1
    RETURNING
      id,
      order_number AS "orderNumber",
      user_id AS "userId",
      branch_id AS "branchId",
      status,
      source,
      total_amount AS "totalAmount",
      note,
      scheduled_for AS "scheduledFor",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
  `,
    [orderId, status]
  );

  const order = result.rows[0];

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  return order;
}

export async function getDashboardSummary(branchId?: string) {
  const branchParams = branchId ? [branchId] : [];
  const branchClause = branchId ? 'WHERE branch_id = $1' : '';
  const branchClauseWithWhere = branchId ? `${branchClause} AND` : 'WHERE';

  const summary = await query<{
    total_orders: number;
    total_revenue: number;
    pending_orders: number;
    in_progress_orders: number;
    completed_orders: number;
    cancelled_orders: number;
  }>(
    `
    SELECT
      COUNT(*)::int AS total_orders,
      COALESCE(SUM(total_amount), 0)::float AS total_revenue,
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_orders,
      COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress_orders,
      COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_orders,
      COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled_orders
    FROM orders
    ${branchClause}
  `,
    branchParams
  );

  const recentOrders = await query<Order>(
    `
    SELECT
      o.id,
      o.order_number AS "orderNumber",
      o.status,
      o.source,
      o.total_amount AS "totalAmount",
      o.created_at AS "createdAt",
      u.full_name AS "userName",
      b.name AS "branchName"
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN branches b ON b.id = o.branch_id
    ${branchClauseWithWhere} o.created_at >= NOW() - INTERVAL '7 days'
    ORDER BY o.created_at DESC
    LIMIT 10
  `,
    branchParams
  );

  return {
    totals: {
      orders: summary.rows[0]?.total_orders ?? 0,
      revenue: summary.rows[0]?.total_revenue ?? 0,
      pending: summary.rows[0]?.pending_orders ?? 0,
      inProgress: summary.rows[0]?.in_progress_orders ?? 0,
      completed: summary.rows[0]?.completed_orders ?? 0,
      cancelled: summary.rows[0]?.cancelled_orders ?? 0
    },
    recentOrders: recentOrders.rows
  };
}

export async function getRecentNotifications(limit = 6): Promise<NotificationItem[]> {
  const result = await query<{
    id: string;
    orderNumber: string;
    status: OrderStatus;
    source: Source;
    createdAt: string;
    userName: string;
  }>(
    `
    SELECT
      o.id,
      o.order_number AS "orderNumber",
      o.status,
      o.source,
      o.created_at AS "createdAt",
      u.full_name AS "userName"
    FROM orders o
    JOIN users u ON u.id = o.user_id
    ORDER BY o.created_at DESC
    LIMIT $1
  `,
    [limit]
  );

  return result.rows.map((row) => ({
    id: row.id,
    title: `#${row.orderNumber} (${row.userName})`,
    message: `Holat: ${row.status.replace('_', ' ')} · Manba: ${row.source.replace('_', ' ')}`,
    createdAt: row.createdAt,
    status: row.status,
    link: `/orders/${row.id}`
  }));
}
