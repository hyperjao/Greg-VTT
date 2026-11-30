import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { RoomSummary } from "@greg/shared";
import { request } from "../lib/socket";
import { useSession } from "../store/session";
import { TopBar } from "../components/TopBar";

export function RoomPage() {
  const { slug = "" } = useParams();
  const connected = useSession((s) => s.status === "connected");
  const [room, setRoom] = useState<RoomSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pede a sala ao servidor a cada (re)conexão.
  useEffect(() => {
    if (!connected) return;
    void request<RoomSummary>((s) => s.emitWithAck("room:get", { slug })).then((res) => {
      if (res.ok) {
        setRoom(res.data);
        setError(null);
      } else setError(res.error);
    });
  }, [connected, slug]);

  const link = `${window.location.origin}/sala/${slug}`;

  return (
    <>
      <TopBar />
      <main className="page stack">
        {error ? (
          <section className="card stack">
            <p className="error">{error}</p>
            <Link to="/">Voltar</Link>
          </section>
        ) : !room ? (
          <p className="muted">{connected ? "Abrindo sala…" : "Aguardando conexão com o servidor…"}</p>
        ) : (
          <section className="card stack">
            <h1>{room.name}</h1>
            <p className="muted">Sala criada e ligada ao servidor. A mesa chega na Fase 1.</p>
            <label>
              Link da sala
              <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
            </label>
            <Link to="/">← Minhas salas</Link>
          </section>
        )}
      </main>
    </>
  );
}
