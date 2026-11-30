import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createRoomInputSchema, ROOM_NAME_MAX, type RoomSummary } from "@greg/shared";
import { request } from "../lib/socket";
import { useSession } from "../store/session";
import { TopBar } from "../components/TopBar";

export function HomePage() {
  const navigate = useNavigate();
  const connected = useSession((s) => s.status === "connected");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [rooms, setRooms] = useState<RoomSummary[] | null>(null);

  useEffect(() => {
    if (!connected) return;
    void request<RoomSummary[]>((s) => s.emitWithAck("room:list")).then((res) => {
      if (res.ok) setRooms(res.data);
      else setError(res.error);
    });
  }, [connected]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    const parsed = createRoomInputSchema.safeParse({ name });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Nome inválido.");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await request<RoomSummary>((s) => s.emitWithAck("room:create", parsed.data));
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(`/sala/${res.data.slug}`);
  }

  return (
    <>
      <TopBar />
      <main className="page stack">
        <form className="card stack" onSubmit={onCreate}>
          <h2>Criar sala</h2>
          <label>
            Nome da sala
            <input
              value={name}
              maxLength={ROOM_NAME_MAX}
              placeholder="Ex.: Campanha das Terças"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy || !connected}>
            {busy ? "Criando…" : "Criar sala"}
          </button>
        </form>

        <section className="card stack">
          <h2>Minhas salas</h2>
          {rooms === null ? (
            <p className="muted">{connected ? "Carregando…" : "Aguardando conexão com o servidor…"}</p>
          ) : rooms.length === 0 ? (
            <p className="muted">Nenhuma sala ainda.</p>
          ) : (
            <ul className="rooms">
              {rooms.map((r) => (
                <li key={r.id}>
                  <Link to={`/sala/${r.slug}`}>{r.name}</Link>
                  <span className="muted small">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
