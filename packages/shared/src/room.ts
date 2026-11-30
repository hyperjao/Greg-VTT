import { z } from "zod";

export const ROOM_NAME_MAX = 60;

export const roomNameSchema = z
  .string()
  .trim()
  .min(1, "Dê um nome para a sala.")
  .max(ROOM_NAME_MAX, `O nome pode ter até ${ROOM_NAME_MAX} caracteres.`);

export const roomSlugSchema = z.string().regex(/^[a-z0-9]{10}$/, "Link de sala inválido.");

export const createRoomInputSchema = z.object({ name: roomNameSchema });
export type CreateRoomInput = z.infer<typeof createRoomInputSchema>;

export const getRoomInputSchema = z.object({ slug: roomSlugSchema });
export type GetRoomInput = z.infer<typeof getRoomInputSchema>;

export const memberRoleSchema = z.enum(["gm", "player", "tv"]);
export type MemberRole = z.infer<typeof memberRoleSchema>;

export const roomSummarySchema = z.object({
  id: z.uuid(),
  slug: roomSlugSchema,
  name: roomNameSchema,
  createdAt: z.string(),
});
export type RoomSummary = z.infer<typeof roomSummarySchema>;
