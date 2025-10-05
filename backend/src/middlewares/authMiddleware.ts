import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { appConfig } from "../config/env";
import { AppError } from "../utils/errors";
import { getAdminProfileById } from "../services/adminAuthService";

interface JwtPayloadExtended extends jwt.JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  if (req.method === 'OPTIONS') {
    return next();
  }

  const header = req.headers.authorization;

  if (!header) {
    return next(new AppError('Token topilmadi', 401));
  }

  const [, token] = header.split(' ');

  if (!token) {
    return next(new AppError('Token noto\'g\'ri', 401));
  }

  try {
    const decoded = jwt.verify(token, appConfig.jwt.secret) as JwtPayloadExtended;
    const profile = await getAdminProfileById(decoded.sub);

    if (!profile) {
      return next(new AppError('Foydalanuvchi topilmadi', 401));
    }

    req.user = profile;
    next();
  } catch (error) {
    next(new AppError('Token tekshiruvida xatolik', 401, error));
  }
}

