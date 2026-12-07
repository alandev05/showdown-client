import { create } from "zustand";
import type { SessionUser } from "./types";

interface SessionState {
  user: SessionUser | null;
  loaded: boolean;
  setUser: (user: SessionUser | null) => void;
}

const useSession = create<SessionState>((set) => {
  return {
    user: null,
    loaded: false,
    setUser: (user) => {
      set({ user, loaded: true });
    },
  };
});


// same site redirect only
function safeNext(next: string | null) {
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }

  return "/";
}

export { useSession, safeNext };
