const LOW_RES_URL_PATTERN =
  /(?:resize-jpeg[_-]?(?:1\d{2}|2[0-5]\d)|[_-](?:1\d{2}|2[0-5]\d)_0\.(?:webp|jpe?g|png)|-(?:1\d{2}|2[0-5]\d)x(?:1\d{2}|2[0-5]\d)\.(?:webp|jpe?g|png))/i;

const WP_SMALL_SIZE_SUFFIX = /-(?:1\d{2}|2\d{2}|300)x(?:1\d{2}|2\d{2}|300)(?=\.(?:jpe?g|png|webp)(?:\?.*)?$)/i;

/** Detects known low-resolution thumbnail URLs (e.g. 200x200 imported thumbnails). */
export function isLowResImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return LOW_RES_URL_PATTERN.test(url);
}

/**
 * Upgrades standard WordPress resized thumbnail URLs (e.g. photo-300x300.jpg -> photo.jpg)
 * and removes tiny CDN resize query parameters (?w=200, ?resize=200,200).
 * Leaves literal filenames like *_200_0.webp untouched so URLs never 404.
 */
export function upgradeWpImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";

  let next = trimmed.replace(WP_SMALL_SIZE_SUFFIX, "");

  try {
    const parsed = new URL(next);
    const w = Number(parsed.searchParams.get("w") ?? "0");
    if (w > 0 && w < 400) {
      parsed.searchParams.delete("w");
      parsed.searchParams.delete("h");
    }
    const resize = parsed.searchParams.get("resize");
    if (resize) {
      const [rw = 0] = resize.split(",").map(Number);
      if (rw > 0 && rw < 400) parsed.searchParams.delete("resize");
    }
    next = parsed.toString();
  } catch {
    // Keep non-absolute URL as-is
  }

  return next;
}

/**
 * Normalizes product image URLs and promotes the first high-resolution gallery image
 * ahead of tiny 200x200 thumbnails whenever a higher-res image exists.
 */
export function pickBestProductImages(rawUrls: string[]): string[] {
  const cleaned = rawUrls.map(upgradeWpImageUrl).filter(Boolean);
  if (cleaned.length <= 1) return cleaned;

  const firstHighResIdx = cleaned.findIndex((u) => !isLowResImageUrl(u));
  if (firstHighResIdx > 0) {
    const best = cleaned[firstHighResIdx]!;
    return [best, ...cleaned.filter((_, idx) => idx !== firstHighResIdx)];
  }
  return cleaned;
}
