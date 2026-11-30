import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";

export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

interface SessionState {
  /** Já sabemos se há login salvo? */
  ready: boolean;
  session: Session | null;
  status: ConnectionStatus;
  statusError: string | null;
  setSession: (session: Session | null) => void;
  setStatus: (status: ConnectionStatus, error?: string) => void;
}

export const useSession = create<SessionState>((set) => ({
  ready: false,
  session: null,
  status: "disconnected",
  statusError: null,
  setSession: (session) => set({ session, ready: true }),
  setStatus: (status, error) => set({ status, statusError: error ?? null }),
}));
