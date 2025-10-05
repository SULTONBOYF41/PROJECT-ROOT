import { query } from '../db/pool';
import type { PaginatedResult, Role, Source, User } from '../types';

export interface UserFilter {
  search?: string;
  branchId?: string;
  role?: Role;
  source?: Source;
  page: number;
  pageSize: number;
}

export async function getUsers(filter: UserFilter): Promise<PaginatedResult<User>> {
  const conditions: string[] = [];
  const values: any[] = [];

  if (filter.search) {
    values.push(`%${filter.search}%`);
    const searchIndex = values.length;
    conditions.push(`(
      u.full_name ILIKE $${searchIndex}
      OR u.phone_number ILIKE $${searchIndex}
      OR u.email ILIKE $${searchIndex}
    )`);
  }

  if (filter.branchId) {
    values.push(filter.branchId);
    conditions.push(`u.branch_id = $${values.length}`);
  }

  if (filter.role) {
    values.push(filter.role);
    conditions.push(`u.role = $${values.length}`);
  }

  if (filter.source) {
    values.push(filter.source);
    conditions.push(`u.signup_source = $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitParam = values.length + 1;
  const offsetParam = values.length + 2;

  const dataQuery = `
    SELECT
      u.id,
      u.full_name AS "fullName",
      u.phone_number AS "phoneNumber",
      u.email,
      u.role,
      u.signup_source AS "signupSource",
      u.branch_id AS "branchId",
      u.last_active_at AS "lastActiveAt",
      u.created_at AS "createdAt",
      b.name AS "branchName"
    FROM users u
    LEFT JOIN branches b ON b.id = u.branch_id
    ${whereClause}
    ORDER BY u.created_at DESC
    LIMIT $${limitParam} OFFSET $${offsetParam}
  `;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM users u
    ${whereClause}
  `;

  const [dataResult, countResult] = await Promise.all([
    query<User>(dataQuery, [...values, filter.pageSize, (filter.page - 1) * filter.pageSize]),
    query<{ total: number }>(countQuery, values)
  ]);

  return {
    data: dataResult.rows,
    total: countResult.rows[0]?.total ?? 0,
    page: filter.page,
    pageSize: filter.pageSize
  };
}

export async function getUserById(userId: string): Promise<User | null> {
  const result = await query<User>(
    `
    SELECT
      u.id,
      u.full_name AS "fullName",
      u.phone_number AS "phoneNumber",
      u.email,
      u.role,
      u.signup_source AS "signupSource",
      u.branch_id AS "branchId",
      u.last_active_at AS "lastActiveAt",
      u.created_at AS "createdAt",
      b.name AS "branchName"
    FROM users u
    LEFT JOIN branches b ON b.id = u.branch_id
    WHERE u.id = $1
  `,
    [userId]
  );

  return result.rows[0] ?? null;
}
