import { config } from "./config";

const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/** Só o domínio do site (ALLOWED_ORIGINS) e, em desenvolvimento, localhost. */
export function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return false;
  const clean = origin.replace(/\/$/, "");
  if (config.allowedOrigins.includes(clean)) return true;
  return !config.isProd && LOCALHOST.test(clean);
}
