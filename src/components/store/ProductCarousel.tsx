import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { productsQuery, type ProductQuery } from "@/lib/queries";
import type { ProductCarouselConfig } from "@/lib/storefront-settings.schema";
import type { Product } from "@/lib/types";

export function carouselToProductQuery(config: ProductCarouselConfig): ProductQuery {
  return {
    page: 1,
    perPage: config.itemCount,
    category: config.categoryId ?? undefined,
    featured: config.featuredOnly ? true : undefined,
    onSale: config.onSaleOnly ? true : undefined,
    orderby: config.orderby,
    order: config.order,
  };
}

function slideBasisClass(visibleDesktop: ProductCarouselConfig["visibleDesktop"]): string {
  if (visibleDesktop === "3") {
    return "flex-[0_0_50%] sm:flex-[0_0_50%] md:flex-[0_0_33.3333%]";
  }
  if (visibleDesktop === "5") {
    return "flex-[0_0_50%] sm:flex-[0_0_33.3333%] md:flex-[0_0_25%] lg:flex-[0_0_20%]";
  }
  return "flex-[0_0_50%] sm:flex-[0_0_33.3333%] lg:flex-[0_0_25%]";
}

export function ProductCarousel({
  config,
  initialProducts,
  priorityFirst = false,
}: {
  config: ProductCarouselConfig;
  initialProducts?: Product[];
  priorityFirst?: boolean;
}) {
  const query = carouselToProductQuery(config);
  const { data, isLoading, isError } = useQuery({
    ...productsQuery(query),
    enabled: config.enabled,
    ...(initialProducts
      ? { initialData: { items: initialProducts, total: initialProducts.length, totalPages: 1 } }
      : {}),
  });

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: config.loop,
    dragFree: false,
    containScroll: "trimSnaps",
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [paused, setPaused] = useState(false);

  const syncState = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setSnapCount(emblaApi.scrollSnapList().length);
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncState();
    emblaApi.on("select", syncState);
    emblaApi.on("reInit", syncState);
    return () => {
      emblaApi.off("select", syncState);
      emblaApi.off("reInit", syncState);
    };
  }, [emblaApi, syncState]);

  useEffect(() => {
    if (!emblaApi || !config.autoplay || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      if (emblaApi.canScrollNext()) emblaApi.scrollNext();
      else emblaApi.scrollTo(0);
    }, config.intervalMs);
    return () => window.clearInterval(timer);
  }, [emblaApi, config.autoplay, config.intervalMs, paused]);

  if (!config.enabled) return null;

  const products = data?.items ?? [];
  const basisCls = slideBasisClass(config.visibleDesktop);
  const isExternalViewAll = /^https?:\/\//i.test(config.viewAllHref);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={config.title}
      className="mx-auto max-w-7xl px-4 pt-12"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-foreground sm:text-xl md:text-2xl">{config.title}</h2>
          {config.subtitle && <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{config.subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {config.autoplay && products.length > 1 && (
            <button
              type="button"
              aria-label={paused ? `Lanjutkan autoplay ${config.title}` : `Jeda autoplay ${config.title}`}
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
          {config.showArrows && products.length > 1 && (
            <>
              <button
                type="button"
                aria-label={`Geser kiri ${config.title}`}
                disabled={!canPrev && !config.loop}
                onClick={() => emblaApi?.scrollPrev()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-card text-foreground hover:bg-secondary disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Geser kanan ${config.title}`}
                disabled={!canNext && !config.loop}
                onClick={() => emblaApi?.scrollNext()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-card text-foreground hover:bg-secondary disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
          {config.showViewAll && config.viewAllLabel && config.viewAllHref && (
            isExternalViewAll ? (
              <a
                href={config.viewAllHref}
                target="_blank"
                rel="noreferrer"
                className="ml-1 text-xs font-semibold text-muted-foreground hover:text-foreground sm:text-sm"
              >
                {config.viewAllLabel}
              </a>
            ) : (
              <Link
                to={config.viewAllHref as "/shop"}
                className="ml-1 text-xs font-semibold text-muted-foreground hover:text-foreground sm:text-sm"
              >
                {config.viewAllLabel}
              </Link>
            )
          )}
        </div>
      </div>

      {isLoading && products.length === 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-xl border border-border bg-secondary/50" />
          ))}
        </div>
      )}

      {isError && (
        <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          Produk untuk {config.title} sedang tidak dapat dimuat.
        </p>
      )}

      {!isLoading && !isError && products.length === 0 && (
        <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          Belum ada produk yang cocok dengan filter carousel ini.
        </p>
      )}

      {products.length > 0 && (
        <>
          <div ref={emblaRef} className="-mx-1 overflow-hidden px-1 py-1">
            <div className="-ml-3 flex sm:-ml-4">
              {products.map((product, idx) => (
                <div key={product.id} className={`min-w-0 pl-3 sm:pl-4 ${basisCls}`}>
                  <ProductCard product={product} priority={priorityFirst && idx < 4} />
                </div>
              ))}
            </div>
          </div>

          {config.showDots && snapCount > 1 && (
            <div className="mt-5 flex justify-center gap-1.5">
              {Array.from({ length: snapCount }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Halaman slide ${idx + 1} pada ${config.title}`}
                  aria-pressed={idx === selectedIndex}
                  onClick={() => emblaApi?.scrollTo(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === selectedIndex ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted-foreground"
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
