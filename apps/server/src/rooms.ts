import { randomInt } from "node:crypto";
import type { RoomSummary } from "@greg/shared";
import { sql } from "./db";
import type { AuthUser } from "./auth";

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

function newSlug(): string {
  let s = "";
  for (let i = 0; i < 10; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

interface RoomRow {
  id: string;
  slug: string;
  name: string;
  created_at: Date;
}

const toSummary = (r: RoomRow): RoomSummary => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  createdAt: r.created_at.toISOString(),
});

export async function createRoom(owner: AuthUser, name: string): Promise<RoomSummary> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = newSlug();
    try {
      const row = await sql.begin(async (tx) => {
        const [room] = await tx<RoomRow[]>`
          insert into rooms (slug, name, owner_id)
          values (${slug}, ${name}, ${owner.id})
          returning id, slug, name, created_at`;
        if (!room) throw new Error("insert sem retorno");
        await tx`
          insert into room_members (room_id, user_id, display_name, role, status)
          values (${room.id}, ${owner.id}, ${(owner.email ?? "Mestre").slice(0, 40)}, 'gm', 'accepted')`;
        return room;
      });
      return toSummary(row);
    } catch (err) {
      // 23505 = slug repetido: tenta outro.
      if ((err as { code?: string }).code === "23505") continue;
      throw err;
    }
  }
  throw new Error("Não foi possível gerar um link único para a sala.");
}

export async function listRooms(owner: AuthUser): Promise<RoomSummary[]> {
  const rows = await sql<RoomRow[]>`
    select id, slug, name, created_at from rooms
    where owner_id = ${owner.id}
    order by created_at desc`;
  return rows.map(toSummary);
}

export async function getRoomForOwner(owner: AuthUser, slug: string): Promise<RoomSummary | null> {
  const [row] = await sql<RoomRow[]>`
    select id, slug, name, created_at from rooms
    where slug = ${slug} and owner_id = ${owner.id}`;
  return row ? toSummary(row) : null;
}
