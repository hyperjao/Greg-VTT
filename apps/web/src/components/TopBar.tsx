import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useSession, type ConnectionStatus } from "../store/session";

const LABELS: Record<ConnectionStatus, string> = {
  connecting: "Conectando…",
  connected: "Conectado ao servidor",
  disconnected: "Desconectado",
  error: "Erro de conexão",
};

export function ConnectionBadge() {
  const status = useSession((s) => s.status);
  const error = useSession((s) => s.statusError);
  return (
    <span className={`badge badge-${status}`} title={error ?? undefined} data-testid="connection-status">
      <span className="dot" />
      {LABELS[status]}
    </span>
  );
}

export function TopBar() {
  const email = useSession((s) => s.session?.user.email);
  return (
    <header className="topbar">
      <Link to="/" className="brand">
        Greg
      </Link>
      <ConnectionBadge />
      <span className="spacer" />
      <span className="muted small">{email}</span>
      <button className="ghost" onClick={() => void supabase.auth.signOut()}>
        Sair
      </button>
    </header>
  );
}
