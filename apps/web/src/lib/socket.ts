import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, HandshakeAuth, Result, ServerToClientEvents } from "@greg/shared";
import { useSession } from "../store/session";

export type GregSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export const socket: GregSocket = io(import.meta.env.VITE_SERVER_URL, {
  autoConnect: false,
  // Lido a cada (re)conexão, então sempre usa o token mais recente.
  auth: (cb) => {
    const token = useSession.getState().session?.access_token;
    const auth: HandshakeAuth = token ? { token } : {};
    cb(auth);
  },
});

const setStatus = useSession.getState().setStatus;
socket.on("connect", () => setStatus("connected"));
socket.on("disconnect", () => setStatus("disconnected"));
socket.on("connect_error", (err) => setStatus("error", err.message));
socket.io.on("reconnect_attempt", () => setStatus("connecting"));

/** Reconecta para o servidor conferir o login atual. */
export function reconnectSocket(): void {
  socket.disconnect();
  setStatus("connecting");
  socket.connect();
}

export function disconnectSocket(): void {
  socket.disconnect();
}

/** Converte timeout ou erro de rede em Result, para a tela sempre ter resposta. */
export async function request<T>(send: (s: ReturnType<GregSocket["timeout"]>) => Promise<Result<T>>): Promise<Result<T>> {
  if (!socket.connected) return { ok: false, error: "Sem conexão com o servidor." };
  try {
    return await send(socket.timeout(8000));
  } catch {
    return { ok: false, error: "O servidor não respondeu. Tente de novo." };
  }
}
