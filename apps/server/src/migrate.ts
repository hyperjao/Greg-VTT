// Aplica os arquivos de migrations/ em ordem, uma vez cada.
import { readdir, readFile } from "node:fs/promises";
import { sql } from "./db";

const dir = new URL("../migrations/", import.meta.url);

await sql`create table if not exists public.schema_migrations (
  name text primary key,
  applied_at timestamptz not null default now()
)`;
await sql`alter table public.schema_migrations enable row level security`;
await sql`revoke all on public.schema_migrations from anon, authenticated`;

const done = new Set((await sql<{ name: string }[]>`select name from schema_migrations`).map((r) => r.name));
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

for (const file of files) {
  if (done.has(file)) continue;
  const text = await readFile(new URL(file, dir), "utf8");
  await sql.begin(async (tx) => {
    await tx.unsafe(text);
    await tx`insert into schema_migrations (name) values (${file})`;
  });
  console.log(`aplicada: ${file}`);
}
console.log("migrações em dia");
await sql.end();
