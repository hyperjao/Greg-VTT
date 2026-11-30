import { Navigate, Route, Routes } from "react-router-dom";
import { useSession } from "./store/session";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";
import { RoomPage } from "./pages/RoomPage";

export function App() {
  const ready = useSession((s) => s.ready);
  const session = useSession((s) => s.session);

  if (!ready) return <main className="center muted">Carregando…</main>;
  if (!session) return <LoginPage />;

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/sala/:slug" element={<RoomPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
