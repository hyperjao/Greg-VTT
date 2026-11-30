import { createClient } from "@supabase/supabase-js";

// Usado SÓ para o login do mestre. O site nunca lê nem grava tabelas:
// tudo passa pelo servidor (regra 3 do CLAUDE.md).
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
});
