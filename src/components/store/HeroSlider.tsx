import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useStorefrontSettings } from "@/lib/storefront-settings";

function ActionLink({
  href,
  label,
  variant,
  hasImage,
}: {
  href: string;
  label: string;
  variant: "primary" | "secondary";
  hasImage: boolean;
}) {
  const cls =
    variant === "primary"
      ? hasImage
        ? "btn-store inline-flex items-center justify-center bg-accent px-6 text-sm font-bold text-accent-foreground transition-opacity hover:opacity-90"
        : "btn-store inline-flex items-center justify-center bg-card px-6 text-sm font-bold text-foreground shadow-sm transition-colors hover:bg-white"
      : hasImage
        ? "btn-store inline-flex items-center justify-center border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20"
        : "btn-store inline-flex items-center justify-center bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90";

  const isExternal = /^https?:\/\//i.test(href);
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={cls}>
        {label}
      </a>
    );
  }
  return (
    <Link to={href as "/shop"} className={cls}>
      {label}
    </Link>
  );
}

export function HeroSlider() {
  const { heroSlider } = useStorefrontSettings();
  const slides = heroSlider.slides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = index < slides.length ? index : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (!heroSlider.enabled || !heroSlider.autoplay || paused || slides.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, heroSlider.intervalMs);
    return () => window.clearInterval(timer);
  }, [heroSlider.enabled, heroSlider.autoplay, heroSlider.intervalMs, paused, slides.length]);

  if (!heroSlider.enabled || !activeSlide) return null;

  const hasImage = Boolean(activeSlide.imageUrl);
  const heightCls =
    heroSlider.height === "compact"
      ? "px-6 py-10 sm:px-10 md:py-14"
      : heroSlider.height === "tall"
        ? "px-6 py-16 sm:px-12 md:py-24"
        : "px-6 py-12 sm:px-12 md:py-18";

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <section
      aria-roledescription={slides.length > 1 ? "carousel" : undefined}
      aria-label="Hero banner"
      className="mx-auto max-w-7xl px-4 pt-5"
    >
      <div
        className={`relative overflow-hidden rounded-[28px] ${
          hasImage ? "bg-primary text-primary-foreground" : "bg-hero text-accent-foreground"
        }`}
      >
        {hasImage ? (
          <>
            <img
              src={activeSlide.imageUrl}
              alt={activeSlide.imageAlt || activeSlide.title}
              width={1600}
              height={720}
              fetchPriority={safeIndex === 0 ? "high" : "auto"}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{ backgroundColor: `rgb(0 0 0 / ${activeSlide.overlayOpacity / 100})` }}
            />
          </>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 600 320"
            fill="none"
            className="pointer-events-none absolute -right-10 top-0 h-full w-auto text-foreground/[0.06]"
          >
            <circle cx="420" cy="160" r="170" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="420" cy="160" r="115" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 6" />
            <rect x="348" y="96" width="144" height="128" rx="22" stroke="currentColor" strokeWidth="1.5" />
            <path d="M380 144h80M380 168h58M380 192h38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}

        <div className={`relative ${heightCls}`}>
          <div className={activeSlide.textAlign === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
            {activeSlide.eyebrow && (
              <p
                className={`text-xs font-bold uppercase tracking-wider sm:text-sm ${
                  hasImage ? "text-accent" : "text-sale"
                }`}
              >
                {activeSlide.eyebrow}
              </p>
            )}
            <h1 className="mt-2.5 text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl">
              {activeSlide.title}
            </h1>
            {activeSlide.subtitle && (
              <p
                className={`mt-4 text-sm leading-relaxed sm:text-base ${
                  hasImage ? "text-white/85" : "text-foreground/75"
                } ${activeSlide.textAlign === "center" ? "mx-auto max-w-xl" : "max-w-lg"}`}
              >
                {activeSlide.subtitle}
              </p>
            )}

            {(activeSlide.primaryCtaLabel || activeSlide.secondaryCtaLabel) && (
              <div
                className={`mt-7 flex flex-wrap gap-3 ${
                  activeSlide.textAlign === "center" ? "justify-center" : ""
                }`}
              >
                {activeSlide.primaryCtaLabel && activeSlide.primaryCtaHref && (
                  <ActionLink
                    href={activeSlide.primaryCtaHref}
                    label={activeSlide.primaryCtaLabel}
                    variant="primary"
                    hasImage={hasImage}
                  />
                )}
                {activeSlide.secondaryCtaLabel && activeSlide.secondaryCtaHref && (
                  <ActionLink
                    href={activeSlide.secondaryCtaHref}
                    label={activeSlide.secondaryCtaLabel}
                    variant="secondary"
                    hasImage={hasImage}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-4 px-1">
          <div className="flex items-center gap-1.5">
            {heroSlider.showDots &&
              slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Tampilkan slide ${idx + 1}: ${s.title}`}
                  aria-pressed={idx === safeIndex}
                  onClick={() => setIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted-foreground"
                  }`}
                />
              ))}
          </div>

          <div className="flex items-center gap-1.5">
            {heroSlider.autoplay && (
              <button
                type="button"
                aria-label={paused ? "Lanjutkan slide otomatis" : "Jeda slide otomatis"}
                onClick={() => setPaused((p) => !p)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-card text-foreground hover:bg-secondary"
              >
                {paused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
            {heroSlider.showArrows && (
              <>
                <button
                  type="button"
                  aria-label="Slide sebelumnya"
                  onClick={prev}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-card text-foreground hover:bg-secondary"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Slide berikutnya"
                  onClick={next}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-card text-foreground hover:bg-secondary"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
