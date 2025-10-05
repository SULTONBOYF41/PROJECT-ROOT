import { query } from '../db/pool';
import type { Branch } from '../types';

export async function getBranches() {
  const result = await query<Branch>(
    `
    SELECT
      id,
      name,
      address,
      phone,
      is_active AS "isActive",
      created_at AS "createdAt"
    FROM branches
    ORDER BY name
  `
  );

  return result.rows;
}
