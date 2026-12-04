import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  getDefaultStorefrontSettings,
  storefrontSettingsSchema,
  type StorefrontSettings,
} from "./storefront-settings.schema";

let cachedSettings: StorefrontSettings | null = null;

export function getSettingsFilePath(): string {
  const custom = process.env["STOREFRONT_SETTINGS_PATH"]?.trim();
  if (custom) return resolve(custom);
  return resolve(process.cwd(), "data", "storefront-settings.json");
}

function deepMerge(base: unknown, override: unknown): unknown {
  if (Array.isArray(override)) return override;
  if (
    base &&
    override &&
    typeof base === "object" &&
    typeof override === "object" &&
    !Array.isArray(base)
  ) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = deepMerge(out[k], v);
      }
    }
    return out;
  }
  return override !== undefined ? override : base;
}

export function clearStorefrontSettingsCache() {
  cachedSettings = null;
}

export async function readStorefrontSettings(): Promise<StorefrontSettings> {
  if (cachedSettings) return cachedSettings;

  const defaults = getDefaultStorefrontSettings();
  const filePath = getSettingsFilePath();

  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    const merged = deepMerge(defaults, parsed);
    const validated = storefrontSettingsSchema.parse(merged);
    cachedSettings = validated;
    return validated;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      console.error("[storefront-settings] failed reading settings file, using defaults:", err);
    }
    cachedSettings = defaults;
    return defaults;
  }
}

export async function writeStorefrontSettings(
  next: StorefrontSettings,
  updatedBy?: string,
): Promise<StorefrontSettings> {
  const payload = storefrontSettingsSchema.parse({
    ...next,
    updatedAt: new Date().toISOString(),
    ...(updatedBy ? { updatedBy } : {}),
  });

  const filePath = getSettingsFilePath();
  await mkdir(dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  await writeFile(tmpPath, JSON.stringify(payload, null, 2), "utf8");
  await rename(tmpPath, filePath);

  cachedSettings = payload;
  return payload;
}

export async function resetStorefrontSettingsOnDisk(updatedBy?: string): Promise<StorefrontSettings> {
  const defaults = getDefaultStorefrontSettings();
  return writeStorefrontSettings(defaults, updatedBy);
}
