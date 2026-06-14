import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), "../.env.local") });
dotenv.config();

let supabase: SupabaseClient | null = null;

export const storageBucket = process.env.SUPABASE_STORAGE_BUCKET || "pet-images";

export class HttpError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_COOKIE_SECRET);
}

export function getSupabase() {
  if (!isSupabaseConfigured()) {
    throw new HttpError(
      500,
      "Supabase 未配置。请在 admin/.env.local 或根目录 .env.local 中设置 SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY。",
    );
  }

  if (!supabase) {
    supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return supabase;
}
