import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { rawStoreFetch } from "./gateway.server";
import {
  readStorefrontSettings,
  resetStorefrontSettingsOnDisk,
  writeStorefrontSettings,
} from "./storefront-settings.server";
import { storefrontSettingsSchema, type StorefrontSettings } from "./storefront-settings.schema";

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  roles: string[];
};

export type AdminAuthResult =
  | { ok: true; user: AdminUser; token: string }
  | { ok: false; reason: "invalid_credentials" | "forbidden" | "unavailable"; message: string };

type AdminCheckResult =
  | { ok: true; user: AdminUser }
  | { ok: false; reason: "unauthorized" | "forbidden" | "unavailable"; message: string };

const verifiedAdminCache = new Map<string, { at: number; user: AdminUser }>();
const ADMIN_CACHE_TTL_MS = 60_000;

function isAdministratorUser(userData: Record<string, unknown>): boolean {
  const roles = Array.isArray(userData["roles"])
    ? (userData["roles"] as unknown[]).map((r) => String(r).toLowerCase())
    : [];
  const capabilities =
    userData["capabilities"] && typeof userData["capabilities"] === "object"
      ? (userData["capabilities"] as Record<string, unknown>)
      : {};
  return roles.includes("administrator") || capabilities["manage_options"] === true;
}

/** Verifies a WordPress JWT token and ensures the user has the `administrator` role. */
export async function verifyAdminToken(token: string): Promise<AdminCheckResult> {
  const cleanToken = token.trim();
  if (cleanToken.length < 10) {
    return { ok: false, reason: "unauthorized", message: "Token tidak valid." };
  }

  const cachedHit = verifiedAdminCache.get(cleanToken);
  if (cachedHit && Date.now() - cachedHit.at < ADMIN_CACHE_TTL_MS) {
    return { ok: true, user: cachedHit.user };
  }

  try {
    const me = await rawStoreFetch("wordpress", "/users/me", {
      query: { context: "edit" },
      headers: { Authorization: `Bearer ${cleanToken}` },
    });

    if (me.status === 401 || me.status === 403) {
      verifiedAdminCache.delete(cleanToken);
      return { ok: false, reason: "unauthorized", message: "Sesi admin sudah berakhir. Silakan masuk kembali." };
    }

    if (!me.ok || !me.data || typeof me.data !== "object") {
      return { ok: false, reason: "unavailable", message: "Gagal memverifikasi akun ke server WordPress." };
    }

    const userData = me.data as Record<string, unknown>;
    const roles = Array.isArray(userData["roles"])
      ? (userData["roles"] as unknown[]).map((r) => String(r))
      : [];

    if (!isAdministratorUser(userData)) {
      return {
        ok: false,
        reason: "forbidden",
        message: "Akses ditolak. Dashboard ini hanya dapat diakses oleh akun WordPress dengan role Administrator.",
      };
    }

    const user: AdminUser = {
      id: Number(userData["id"] ?? 0),
      name: String(userData["name"] || userData["username"] || "Administrator"),
      email: String(userData["email"] || ""),
      roles,
    };

    verifiedAdminCache.set(cleanToken, { at: Date.now(), user });
    if (verifiedAdminCache.size > 100) {
      verifiedAdminCache.delete(verifiedAdminCache.keys().next().value!);
    }

    return { ok: true, user };
  } catch (err) {
    console.error("[admin] verifyAdminToken failed:", err);
    return { ok: false, reason: "unavailable", message: "Tidak dapat terhubung ke server autentikasi WordPress." };
  }
}

export const getStorefrontSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<StorefrontSettings> => readStorefrontSettings(),
);

export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        username: z.string().trim().min(1).max(200),
        password: z.string().min(1).max(200),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AdminAuthResult> => {
    try {
      const res = await rawStoreFetch("wordpress", "/wp-json/jwt-auth/v1/token", {
        method: "POST",
        body: { username: data.username, password: data.password },
      });

      const body =
        res.data && typeof res.data === "object" ? (res.data as Record<string, unknown>) : {};
      const token = typeof body["token"] === "string" ? body["token"] : "";

      if (!token) {
        return {
          ok: false,
          reason: "invalid_credentials",
          message: "Username/email atau kata sandi WordPress salah.",
        };
      }

      const check = await verifyAdminToken(token);
      if (!check.ok) {
        return {
          ok: false,
          reason: check.reason === "forbidden" ? "forbidden" : "unavailable",
          message: check.message,
        };
      }

      return { ok: true, user: check.user, token };
    } catch (err) {
      console.error("[admin] loginAdmin failed:", err);
      return { ok: false, reason: "unavailable", message: "Gagal menghubungi server WordPress." };
    }
  });

export const verifyAdminSession = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().min(10).max(4000) }).parse(d))
  .handler(async ({ data }): Promise<AdminCheckResult> => verifyAdminToken(data.token));

export const saveStorefrontSettings = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        token: z.string().min(10).max(4000),
        settings: storefrontSettingsSchema,
      })
      .parse(d),
  )
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; settings: StorefrontSettings }
      | { ok: false; reason: "unauthorized" | "forbidden" | "unavailable"; message: string }
    > => {
      const check = await verifyAdminToken(data.token);
      if (!check.ok) return check;

      try {
        const saved = await writeStorefrontSettings(data.settings, check.user.email || check.user.name);
        return { ok: true, settings: saved };
      } catch (err) {
        console.error("[admin] saveStorefrontSettings failed:", err);
        return { ok: false, reason: "unavailable", message: "Gagal menyimpan pengaturan storefront ke disk." };
      }
    },
  );

export const resetStorefrontSettings = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().min(10).max(4000) }).parse(d))
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; settings: StorefrontSettings }
      | { ok: false; reason: "unauthorized" | "forbidden" | "unavailable"; message: string }
    > => {
      const check = await verifyAdminToken(data.token);
      if (!check.ok) return check;

      try {
        const settings = await resetStorefrontSettingsOnDisk(check.user.email || check.user.name);
        return { ok: true, settings };
      } catch (err) {
        console.error("[admin] resetStorefrontSettings failed:", err);
        return { ok: false, reason: "unavailable", message: "Gagal mereset pengaturan storefront." };
      }
    },
  );
