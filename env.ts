import { config } from 'dotenv';
import { z } from 'zod';

config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default('0.0.0.0'),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().default('Ruhshona Tort'),
  DB_USER: z.string().default('postgres'),
  DB_PASSWORD: z.string().default('977907762s'),
  TELEGRAM_ADMIN_IDS: z.string().optional().default('')
});

const parsed = envSchema.parse(process.env);

export const appConfig = {
  env: parsed.NODE_ENV,
  port: parsed.PORT,
  host: parsed.HOST,
  db: {
    host: parsed.DB_HOST,
    port: parsed.DB_PORT,
    name: parsed.DB_NAME,
    user: parsed.DB_USER,
    password: parsed.DB_PASSWORD
  },
  telegramAdminIds: parsed.TELEGRAM_ADMIN_IDS
    ? parsed.TELEGRAM_ADMIN_IDS.split(',').map((id) => id.trim()).filter(Boolean)
    : []
} as const;
