import { useSyncExternalStore } from "react";
import type { AdminUser } from "./admin.functions";

export type AdminSession = {
  user: AdminUser;
  token: string;
};

const KEY = "javagadget-admin-auth-v1";
let session: AdminSession | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    session = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    session = null;
  }
}

function commit(next: AdminSession | null) {
  session = next;
  if (typeof window !== "undefined") {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  }
  listeners.forEach((l) => l());
}

export const adminAuth = {
  signIn: (next: AdminSession) => {
    load();
    commit(next);
  },
  signOut: () => {
    load();
    commit(null);
  },
};

export function useAdminAuth() {
  return useSyncExternalStore(
    (cb) => {
      load();
      listeners.add(cb);
      cb();
      return () => listeners.delete(cb);
    },
    () => (loaded ? session : null),
    () => null,
  );
}
