import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import useEmblaCarousel from "embla-carousel-react";
import {
  AppWindow,
  BatteryCharging,
  Cable,
  Camera,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Droplet,
  Gamepad2,
  HardDrive,
  Headphones,
  Home,
  Keyboard,
  Laptop,
  Layers,
  Monitor,
  Network,
  Package,
  PenTool,
  Plug,
  Printer,
  Router,
  Shield,
  Smartphone,
  Speaker,
  Usb,
  Watch,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/types";

export type CategoryVisualKey =
  | "hardware"
  | "networking"
  | "accessories"
  | "electronics"
  | "wiring"
  | "storage"
  | "input"
  | "appliances"
  | "audio"
  | "computer"
  | "gaming"
  | "router"
  | "headphone"
  | "stationary"
  | "monitor"
  | "adapter"
  | "wifi"
  | "vga"
  | "security"
  | "power"
  | "webcam"
  | "printer"
  | "switch"
  | "software"
  | "smartwatch"
  | "laptop"
  | "ink"
  | "phone"
  | "generic";

type CategoryVisualMeta = {
  key: CategoryVisualKey;
  Icon: LucideIcon;
  tint: string;
};

export function resolveCategoryVisual(name: string, slug = ""): CategoryVisualMeta {
  const hay = `${name} ${slug}`.toLowerCase();

  if (/smartwatch|watch|jam/.test(hay)) return { key: "smartwatch", Icon: Watch, tint: "rgba(37, 99, 235, 0.08)" };
  if (/laptop|notebook|macbook/.test(hay)) return { key: "laptop", Icon: Laptop, tint: "rgba(30, 41, 59, 0.08)" };
  if (/headphone|headset|earphone|tws/.test(hay)) return { key: "headphone", Icon: Headphones, tint: "rgba(147, 51, 234, 0.08)" };
  if (/smartphone|handphone|\bhp\b|\bphone\b/.test(hay)) return { key: "phone", Icon: Smartphone, tint: "rgba(15, 118, 110, 0.08)" };
  if (/audio|speaker|sound|mic/.test(hay)) return { key: "audio", Icon: Speaker, tint: "rgba(124, 58, 237, 0.08)" };
  if (/gaming|game|hobby|collection/.test(hay)) return { key: "gaming", Icon: Gamepad2, tint: "rgba(220, 38, 38, 0.08)" };
  if (/mouse|keyboard|keypad/.test(hay)) return { key: "input", Icon: Keyboard, tint: "rgba(79, 70, 229, 0.08)" };
  if (/memory|storage|ssd|hdd|flash|ram|sd/.test(hay)) return { key: "storage", Icon: HardDrive, tint: "rgba(14, 116, 144, 0.08)" };
  if (/modem|router/.test(hay)) return { key: "router", Icon: Router, tint: "rgba(2, 132, 199, 0.08)" };
  if (/wifi|wireless|extender|receiver/.test(hay)) return { key: "wifi", Icon: Wifi, tint: "rgba(3, 105, 161, 0.08)" };
  if (/switch|hub|mesh/.test(hay)) return { key: "switch", Icon: Network, tint: "rgba(15, 118, 110, 0.08)" };
  if (/network/.test(hay)) return { key: "networking", Icon: Network, tint: "rgba(2, 132, 199, 0.08)" };
  if (/vga|gpu|grafis|graphic/.test(hay)) return { key: "vga", Icon: Layers, tint: "rgba(194, 65, 12, 0.08)" };
  if (/monitor|layar|display/.test(hay)) return { key: "monitor", Icon: Monitor, tint: "rgba(30, 64, 175, 0.08)" };
  if (/pc|desktop|computer|all in one|all-in-one|aio/.test(hay))
    return { key: "computer", Icon: Monitor, tint: "rgba(51, 65, 85, 0.08)" };
  if (/webcam|camera|kamera|cctv/.test(hay)) return { key: "webcam", Icon: Camera, tint: "rgba(71, 85, 105, 0.08)" };
  if (/security|pengintai|keamanan/.test(hay)) return { key: "security", Icon: Shield, tint: "rgba(21, 128, 61, 0.08)" };
  if (/power|psu|battery|baterai|ups/.test(hay)) return { key: "power", Icon: BatteryCharging, tint: "rgba(217, 119, 6, 0.09)" };
  if (/printer|scanner|cetak/.test(hay)) return { key: "printer", Icon: Printer, tint: "rgba(75, 85, 99, 0.08)" };
  if (/tinta|ink|toner|cartridge/.test(hay)) return { key: "ink", Icon: Droplet, tint: "rgba(8, 145, 178, 0.09)" };
  if (/adapter|converter|dongle|usb/.test(hay)) return { key: "adapter", Icon: Usb, tint: "rgba(100, 116, 139, 0.09)" };
  if (/wiring|port|kabel|cable/.test(hay)) return { key: "wiring", Icon: Cable, tint: "rgba(71, 85, 105, 0.09)" };
  if (/software|lisensi|windows|office/.test(hay)) return { key: "software", Icon: AppWindow, tint: "rgba(37, 99, 235, 0.08)" };
  if (/stationary|stationery|atk|tulis/.test(hay)) return { key: "stationary", Icon: PenTool, tint: "rgba(180, 83, 9, 0.08)" };
  if (/home|appliance|rumah/.test(hay)) return { key: "appliances", Icon: Home, tint: "rgba(22, 163, 74, 0.08)" };
  if (/elektronik|electronic/.test(hay)) return { key: "electronics", Icon: Zap, tint: "rgba(202, 138, 4, 0.09)" };
  if (/hardware|peripheral|komponen|motherboard|cpu/.test(hay))
    return { key: "hardware", Icon: Cpu, tint: "rgba(30, 41, 59, 0.08)" };
  if (/accessor|aksesor/.test(hay)) return { key: "accessories", Icon: Plug, tint: "rgba(79, 70, 229, 0.07)" };

  return { key: "generic", Icon: Package, tint: "rgba(51, 65, 85, 0.07)" };
}

/** Seamless, category-matched architectural line-art backdrop softly faded behind each category card. */
function CategoryBackdropSvg({ visualKey }: { visualKey: CategoryVisualKey }) {
  switch (visualKey) {
    case "hardware":
    case "vga":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <rect x="142" y="28" width="56" height="56" rx="8" stroke="currentColor" strokeWidth="1.2" />
          <rect x="156" y="42" width="28" height="28" rx="4" stroke="currentColor" strokeWidth="1" />
          <path d="M120 42h22M120 56h22M120 70h22M198 42h24M198 56h24M198 70h24M156 8v20M170 8v20M184 8v20M156 84v24M170 84v24M184 84v24" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="116" cy="42" r="2.5" stroke="currentColor" strokeWidth="1" />
          <circle cx="116" cy="70" r="2.5" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "networking":
    case "router":
    case "wifi":
    case "switch":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <circle cx="188" cy="64" r="16" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="188" cy="64" r="34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="188" cy="64" r="54" stroke="currentColor" strokeWidth="1" />
          <circle cx="188" cy="64" r="74" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" />
          <circle cx="188" cy="64" r="4" fill="currentColor" />
        </svg>
      );
    case "storage":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <rect x="130" y="18" width="94" height="24" rx="5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="130" y="48" width="94" height="24" rx="5" stroke="currentColor" strokeWidth="1.2" />
          <rect x="130" y="78" width="94" height="24" rx="5" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="144" cy="30" r="2.5" fill="currentColor" />
          <circle cx="144" cy="60" r="2.5" fill="currentColor" />
          <circle cx="144" cy="90" r="2.5" fill="currentColor" />
          <path d="M160 30h48M160 60h48M160 90h36" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "audio":
    case "headphone":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <path d="M114 60v0M126 44v32M138 30v60M150 48v24M162 20v80M174 38v44M186 26v68M198 42v36M210 34v52M222 50v20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "input":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={124 + col * 22}
                y={22 + row * 24}
                width="17"
                height="17"
                rx="3.5"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            )),
          )}
          <rect x="146" y="94" width="61" height="14" rx="3.5" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "monitor":
    case "computer":
    case "laptop":
    case "software":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <rect x="128" y="18" width="96" height="64" rx="6" stroke="currentColor" strokeWidth="1.3" />
          <path d="M128 32h96M162 82v16M190 82v16M148 98h56" stroke="currentColor" strokeWidth="1.1" />
          <path d="M142 48h34M142 58h56M142 68h42" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case "gaming":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <circle cx="152" cy="60" r="22" stroke="currentColor" strokeWidth="1.2" />
          <path d="M152 48v24M140 60h24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="198" cy="48" r="5" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="212" cy="60" r="5" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="198" cy="72" r="5" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="184" cy="60" r="5" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "wiring":
    case "adapter":
    case "accessories":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <path d="M112 30c30 0 24 60 54 60s24-60 60-60" stroke="currentColor" strokeWidth="1.4" />
          <path d="M112 52c30 0 24 46 54 46s24-46 60-46" stroke="currentColor" strokeWidth="1.1" strokeDasharray="5 4" />
          <rect x="206" y="22" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.2" />
          <rect x="206" y="44" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case "webcam":
    case "security":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <circle cx="180" cy="60" r="38" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="180" cy="60" r="24" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="180" cy="60" r="10" stroke="currentColor" strokeWidth="1.3" />
          <path d="M180 12v10M180 98v10M132 60h10M218 60h10" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "power":
    case "electronics":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <path d="M112 62h24l10-26 14 52 14-42 10 16h44" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="180" cy="60" r="44" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 5" />
        </svg>
      );
    case "printer":
    case "ink":
    case "stationary":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <rect x="144" y="16" width="68" height="86" rx="6" stroke="currentColor" strokeWidth="1.2" />
          <path d="M158 36h40M158 50h40M158 64h28M158 78h34" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case "smartwatch":
    case "phone":
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <rect x="156" y="16" width="48" height="88" rx="12" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="180" cy="60" r="16" stroke="currentColor" strokeWidth="1.1" />
          <path d="M180 51v9l6 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 120" fill="none" aria-hidden="true" className="h-full w-full">
          <rect x="144" y="24" width="68" height="68" rx="10" stroke="currentColor" strokeWidth="1.2" />
          <path d="M144 48h68M178 24v68" stroke="currentColor" strokeWidth="1" />
          <circle cx="128" cy="86" r="14" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
        </svg>
      );
  }
}

export function CategoryLineIcon({
  name,
  slug,
  className = "h-4 w-4",
}: {
  name: string;
  slug?: string;
  className?: string;
}) {
  const { Icon } = resolveCategoryVisual(name, slug);
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
}

export function chunkCategories<T>(items: T[], perSlide = 4): T[][] {
  if (perSlide <= 0 || items.length === 0) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += perSlide) {
    chunks.push(items.slice(i, i + perSlide));
  }
  return chunks;
}

function CategoryCard({ cat, compact = false }: { cat: Category; compact?: boolean }) {
  const visual = resolveCategoryVisual(cat.name, cat.slug);
  const Icon = visual.Icon;
  return (
    <Link
      to="/shop"
      search={{ category: cat.id }}
      className={`group relative flex items-center overflow-hidden rounded-[20px] border border-border/60 bg-card transition-all hover:border-foreground/30 hover:shadow-card ${
        compact ? "min-h-[78px] gap-2.5 p-3" : "min-h-22 gap-3 p-3.5"
      }`}
    >
      {/* Seamless background tint + matched category visual faded smoothly into card surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(125deg, transparent 35%, ${visual.tint} 100%)`,
        }}
      />
      {cat.image ? (
        <img
          src={cat.image}
          alt=""
          width={200}
          height={120}
          loading="lazy"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/5 object-cover opacity-20 transition-opacity group-hover:opacity-30"
          style={{
            maskImage: "linear-gradient(to left, rgba(0,0,0,0.9), transparent)",
            WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,0.9), transparent)",
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 text-foreground/[0.11] transition-colors group-hover:text-foreground/[0.18]"
          style={{
            maskImage: "linear-gradient(to left, rgba(0,0,0,0.95) 20%, transparent 82%)",
            WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,0.95) 20%, transparent 82%)",
          }}
        >
          <CategoryBackdropSvg visualKey={visual.key} />
        </div>
      )}

      <span
        className={`relative z-10 inline-flex shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/95 text-foreground transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground ${
          compact ? "h-10 w-10" : "h-12 w-12"
        }`}
      >
        <Icon className={compact ? "h-4 w-4" : "h-5 w-5"} strokeWidth={1.5} aria-hidden="true" />
      </span>

      <span className="relative z-10 min-w-0 flex-1">
        <span
          className={`line-clamp-2 block font-semibold leading-snug text-foreground ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          {cat.name}
        </span>
        <span className={`mt-0.5 block text-muted-foreground ${compact ? "text-[11px]" : "text-xs"}`}>
          {cat.count} produk
        </span>
      </span>
    </Link>
  );
}

export function CategoryShowcase({
  categories,
  maxItems = 16,
}: {
  categories: Category[];
  maxItems?: number;
}) {
  const visible = useMemo(() => categories.slice(0, maxItems), [categories, maxItems]);
  const mobileSlides = useMemo(() => chunkCategories(visible, 4), [visible]);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    dragFree: false,
    containScroll: "trimSnaps",
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(mobileSlides.length);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(mobileSlides.length > 1);

  const syncState = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setSnapCount(emblaApi.scrollSnapList().length);
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return undefined;
    syncState();
    emblaApi.on("select", syncState);
    emblaApi.on("reInit", syncState);
    return () => {
      emblaApi.off("select", syncState);
      emblaApi.off("reInit", syncState);
    };
  }, [emblaApi, syncState]);

  if (!visible.length) return null;

  return (
    <section aria-label="Kategori produk" className="mx-auto max-w-7xl px-4 pt-10">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold text-foreground sm:text-xl">Kategori Produk</h2>
        <div className="flex items-center gap-2">
          {mobileSlides.length > 1 && (
            <div className="flex items-center gap-1.5 sm:hidden">
              <button
                type="button"
                aria-label="Slide kategori sebelumnya"
                disabled={!canPrev}
                onClick={() => emblaApi?.scrollPrev()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground transition-colors hover:bg-secondary disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Slide kategori berikutnya"
                disabled={!canNext}
                onClick={() => emblaApi?.scrollNext()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground transition-colors hover:bg-secondary disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
          <Link to="/shop" className="text-xs font-semibold text-muted-foreground hover:text-foreground sm:text-sm">
            Lihat semua
          </Link>
        </div>
      </div>

      {/* Mobile: 2 columns x 2 rows slideable carousel */}
      <div className="sm:hidden" aria-roledescription="carousel" aria-label="Slider kategori produk">
        <div ref={emblaRef} className="-mx-1 overflow-hidden px-1 py-1">
          <div className="-ml-3 flex">
            {mobileSlides.map((slideCats, slideIdx) => (
              <div key={slideIdx} className="min-w-0 flex-[0_0_100%] pl-3">
                <div className="grid grid-cols-2 grid-rows-2 gap-2.5">
                  {slideCats.map((cat) => (
                    <CategoryCard key={cat.id} cat={cat} compact />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {snapCount > 1 && (
          <div className="mt-3.5 flex justify-center gap-1.5">
            {Array.from({ length: snapCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Halaman kategori ${idx + 1}`}
                aria-pressed={idx === selectedIndex}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === selectedIndex ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted-foreground"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Tablet & Desktop: responsive multi-column grid */}
      <div className="hidden gap-3 sm:grid sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {visible.map((cat) => (
          <CategoryCard key={cat.id} cat={cat} />
        ))}
      </div>
    </section>
  );
}
