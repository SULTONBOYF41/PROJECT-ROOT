import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { appConfig } from '../config/env';

type QueryParams = any[] | undefined;

export const dbPool = new Pool({
  host: appConfig.db.host,
  port: appConfig.db.port,
  database: appConfig.db.name,
  user: appConfig.db.user,
  password: appConfig.db.password,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000
});

dbPool.on('error', (error: Error) => {
  console.error('Unexpected database error', error);
});

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params?: QueryParams): Promise<QueryResult<T>> {
  return dbPool.query<T>(text, params);
}

export async function withTransaction<T>(handler: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await dbPool.connect();
  try {
    await client.query('BEGIN');
    const result = await handler(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
