import type { CreateRoomInput, GetRoomInput, RoomSummary } from "./room";

/** Resposta padrão de toda operação com confirmação (ack). */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export interface ClientToServerEvents {
  "room:create": (input: CreateRoomInput, ack: (res: Result<RoomSummary>) => void) => void;
  "room:list": (ack: (res: Result<RoomSummary[]>) => void) => void;
  "room:get": (input: GetRoomInput, ack: (res: Result<RoomSummary>) => void) => void;
}

export interface ServerToClientEvents {
  "server:hello": (info: { version: string; user: { id: string; email: string | null } | null }) => void;
}

/** Dados que o cliente manda no handshake do Socket.io. */
export interface HandshakeAuth {
  /** access_token do Supabase (só o mestre tem). */
  token?: string;
}
