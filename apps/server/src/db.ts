import postgres from "postgres";
import { config } from "./config";

// Conexão pelo "Session pooler" do Supabase (IPv4).
export const sql = postgres(config.databaseUrl, {
  ssl: "require",
  max: 5,
  idle_timeout: 30,
  connection: { application_name: "greg-server" },
});
