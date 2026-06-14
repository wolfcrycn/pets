import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { HttpError, isAdminConfigured } from "./supabase";

const cookieName = "heart_whiskers_admin";
const sessionDurationMs = 8 * 60 * 60 * 1000;

function base64Url(input: string) {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string) {
  const secret = process.env.ADMIN_COOKIE_SECRET;
  if (!secret) {
    throw new HttpError(500, "ADMIN_COOKIE_SECRET 未配置");
  }

  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

function parseCookies(header = "") {
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [key, ...value] = part.split("=");
        return [key, decodeURIComponent(value.join("="))];
      }),
  );
}

export function createSessionCookie() {
  const payload = base64Url(
    JSON.stringify({
      sub: "admin",
      exp: Date.now() + sessionDurationMs,
    }),
  );
  return `${payload}.${sign(payload)}`;
}

export function verifySessionCookie(cookieValue?: string) {
  if (!cookieValue) return false;
  const [payload, signature] = cookieValue.split(".");
  if (!payload || !signature) return false;

  const expected = sign(payload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return false;
  }

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub: string;
      exp: number;
    };
    return session.sub === "admin" && session.exp > Date.now();
  } catch {
    return false;
  }
}

export function isAuthenticated(req: Request) {
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionCookie(cookies[cookieName]);
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!isAdminConfigured()) {
    next(new HttpError(500, "管理员登录未配置。请设置 ADMIN_PASSWORD 和 ADMIN_COOKIE_SECRET。"));
    return;
  }

  if (!isAuthenticated(req)) {
    next(new HttpError(401, "请先登录管理后台"));
    return;
  }

  next();
}

export function setSession(res: Response) {
  res.cookie(cookieName, createSessionCookie(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: sessionDurationMs,
    path: "/",
  });
}

export function clearSession(res: Response) {
  res.cookie(cookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
}
