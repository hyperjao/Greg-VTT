import { createClient } from "@supabase/supabase-js";
import { config } from "./config";

export interface AuthUser {
  id: string;
  email: string | null;
}

const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

/**
 * Confere o token com o próprio Supabase (auth.getUser), que valida assinatura,
 * expiração e se a sessão ainda existe. Nunca confiamos só em decodificar o JWT.
 */
export async function verifyToken(token: string): Promise<AuthUser | null> {
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}
