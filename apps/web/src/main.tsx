import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { supabase } from "./lib/supabase";
import { disconnectSocket, reconnectSocket } from "./lib/socket";
import { useSession } from "./store/session";
import "./styles.css";

// Login do mestre → (re)conecta ao servidor com o token novo.
supabase.auth.onAuthStateChange((event, session) => {
  const prevUser = useSession.getState().session?.user.id;
  useSession.getState().setSession(session);
  if (!session) {
    disconnectSocket();
    return;
  }
  if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
    if (prevUser !== session.user.id || event === "INITIAL_SESSION") reconnectSocket();
  }
});

const root = document.getElementById("root");
if (!root) throw new Error("#root não encontrado");
createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
