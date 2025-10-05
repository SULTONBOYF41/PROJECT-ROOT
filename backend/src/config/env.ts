import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default("0.0.0.0"),
  DB_HOST: z.string().optional().default("localhost"),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().optional().default("Ruhshona Tort"),
  DB_USER: z.string().optional().default("postgres"),
  DB_PASSWORD: z.string().optional().default("977907762s"),
  TELEGRAM_ADMIN_IDS: z.string().optional().default(""),
  JWT_SECRET: z.string().optional().default("ruhshona-super-secret"),
  JWT_EXPIRES_IN: z.string().optional().default("1d"),
  DEFAULT_ADMIN_EMAIL: z.string().email().optional().default("admin@ruhshona.uz"),
  DEFAULT_ADMIN_PASSWORD: z.string().optional().default("Admin123!"),
  DEFAULT_ADMIN_NAME: z.string().optional().default("Bosh Administrator")
});

const parsed = envSchema.parse(process.env);

const telegramIdsRaw: string = parsed.TELEGRAM_ADMIN_IDS ?? "";

export const appConfig = {
  env: parsed.NODE_ENV,
  port: parsed.PORT,
  host: parsed.HOST,
  db: {
    host: parsed.DB_HOST ?? "localhost",
    port: parsed.DB_PORT,
    name: parsed.DB_NAME ?? "Ruhshona Tort",
    user: parsed.DB_USER ?? "postgres",
    password: parsed.DB_PASSWORD ?? "977907762s"
  },
  jwt: {
    secret: parsed.JWT_SECRET ?? "ruhshona-super-secret",
    expiresIn: parsed.JWT_EXPIRES_IN ?? "1d"
  },
  defaultAdmin: {
    email: parsed.DEFAULT_ADMIN_EMAIL,
    password: parsed.DEFAULT_ADMIN_PASSWORD,
    fullName: parsed.DEFAULT_ADMIN_NAME
  },
  telegramAdminIds: telegramIdsRaw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
} as const;
