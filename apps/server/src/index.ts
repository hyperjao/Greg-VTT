import { createServer } from "node:http";
import { Server, type Socket } from "socket.io";
import {
  createRoomInputSchema,
  getRoomInputSchema,
  type ClientToServerEvents,
  type HandshakeAuth,
  type Result,
  type ServerToClientEvents,
} from "@greg/shared";
import { config } from "./config";
import { verifyToken, type AuthUser } from "./auth";
import { isOriginAllowed } from "./origins";
import { createRoom, getRoomForOwner, listRooms } from "./rooms";
import { sql } from "./db";

const VERSION = "0.0.0";

interface SocketData {
  user: AuthUser | null;
}
type InterServer = Record<string, never>;
type GregSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServer, SocketData>;

const http = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, version: VERSION }));
    return;
  }
  res.writeHead(404).end();
});

const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServer, SocketData>(http, {
  cors: {
    origin: (origin, cb) => cb(null, isOriginAllowed(origin)),
    credentials: false,
  },
  // CORS não vale para WebSocket puro: conferimos o Origin em toda requisição.
  allowRequest: (req, cb) => {
    const ok = isOriginAllowed(req.headers.origin);
    cb(ok ? null : "Origem não permitida", ok);
  },
});

io.use((socket, next) => {
  const auth = socket.handshake.auth as HandshakeAuth;
  socket.data.user = null;
  if (!auth.token) return next();
  verifyToken(auth.token).then(
    (user) => {
      if (!user) return next(new Error("Sessão inválida. Entre de novo."));
      socket.data.user = user;
      next();
    },
    (err: unknown) => {
      console.error(err);
      next(new Error("Não foi possível conferir o login."));
    },
  );
});

/** Garante resposta ao cliente mesmo se algo der errado no servidor. */
function handle<T>(ack: (res: Result<T>) => void, fn: () => Promise<Result<T>>): void {
  if (typeof ack !== "function") return;
  fn().then(ack, (err: unknown) => {
    console.error(err);
    ack({ ok: false, error: "Erro no servidor. Tente de novo." });
  });
}

const NEEDS_LOGIN = { ok: false, error: "Só o mestre logado pode fazer isso." } as const;

io.on("connection", (socket: GregSocket) => {
  socket.emit("server:hello", { version: VERSION, user: socket.data.user });

  socket.on("room:create", (input, ack) =>
    handle(ack, async () => {
      const user = socket.data.user;
      if (!user) return NEEDS_LOGIN;
      const parsed = createRoomInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
      return { ok: true, data: await createRoom(user, parsed.data.name) };
    }),
  );

  socket.on("room:list", (ack) =>
    handle(ack, async () => {
      const user = socket.data.user;
      if (!user) return NEEDS_LOGIN;
      return { ok: true, data: await listRooms(user) };
    }),
  );

  socket.on("room:get", (input, ack) =>
    handle(ack, async () => {
      const user = socket.data.user;
      if (!user) return NEEDS_LOGIN;
      const parsed = getRoomInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: "Sala não encontrada." };
      const room = await getRoomForOwner(user, parsed.data.slug);
      if (!room) return { ok: false, error: "Sala não encontrada." };
      await socket.join(`room:${room.id}`);
      return { ok: true, data: room };
    }),
  );
});

http.listen(config.port, "0.0.0.0", () => {
  console.log(`Greg server ouvindo em 0.0.0.0:${config.port} (${config.isProd ? "produção" : "dev"})`);
  if (config.isProd && config.allowedOrigins.length === 0) {
    console.warn("ALLOWED_ORIGINS vazio: nenhum site conseguirá conectar.");
  }
});

async function shutdown(): Promise<void> {
  await io.close();
  await sql.end({ timeout: 5 });
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown());
process.on("SIGINT", () => void shutdown());
