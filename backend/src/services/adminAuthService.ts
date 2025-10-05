import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { query } from "../db/pool";
import { appConfig } from "../config/env";
import { AppError } from "../utils/errors";
import type { AdminUser } from "../types";

interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  password_hash: string;
}

export async function findAdminByEmail(email: string): Promise<AdminUserRow | null> {
  const result = await query<AdminUserRow>(
    `
      SELECT id, email, full_name, role, password_hash
      FROM admin_users
      WHERE email = $1
    `,
    [email.toLowerCase()]
  );

  return result.rows[0] ?? null;
}

export async function createAdminUser(email: string, password: string, fullName: string, role = 'super_admin') {
  const passwordHash = await bcrypt.hash(password, 10);

  const result = await query<AdminUserRow>(
    `
      INSERT INTO admin_users (email, password_hash, full_name, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO UPDATE
      SET password_hash = EXCLUDED.password_hash,
          full_name = EXCLUDED.full_name,
          role = EXCLUDED.role
      RETURNING id, email, full_name, role, password_hash
    `,
    [email.toLowerCase(), passwordHash, fullName, role]
  );

  return result.rows[0];
}

export async function validatePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(admin: AdminUserRow) {
  const payload = {
    sub: admin.id,
    email: admin.email,
    role: admin.role
  } satisfies jwt.JwtPayload;

  const options: SignOptions = {
    expiresIn: appConfig.jwt.expiresIn as SignOptions['expiresIn']
  };

  return jwt.sign(payload, appConfig.jwt.secret, options);
}

export async function loginAdmin(email: string, password: string) {
  let admin = await findAdminByEmail(email);

  if (!admin && email.toLowerCase() === appConfig.defaultAdmin.email.toLowerCase()) {
    admin = await createAdminUser(
      appConfig.defaultAdmin.email,
      appConfig.defaultAdmin.password,
      appConfig.defaultAdmin.fullName
    );
  }

  if (!admin) {
    throw new AppError("Login yoki parol noto'g'ri", 401);
  }

  const isValid = await validatePassword(password, admin.password_hash);

  if (!isValid) {
    throw new AppError("Login yoki parol noto'g'ri", 401);
  }

  const token = generateToken(admin);

  const profile: AdminUser = {
    id: admin.id,
    email: admin.email,
    fullName: admin.full_name,
    role: admin.role
  };

  return { token, profile };
}

export async function getAdminProfileById(id: string): Promise<AdminUser | null> {
  const result = await query<AdminUserRow>(
    `
      SELECT id, email, full_name, role, password_hash
      FROM admin_users
      WHERE id = $1
    `,
    [id]
  );

  const admin = result.rows[0];

  if (!admin) {
    return null;
  }

  return {
    id: admin.id,
    email: admin.email,
    fullName: admin.full_name,
    role: admin.role
  };
}
