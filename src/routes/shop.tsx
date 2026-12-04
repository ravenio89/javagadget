import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { X } from "lucide-react";
import { z } from "zod";
import { siteConfig } from "@/config/site.config";
import { formatPrice } from "@/lib/format";
import { categoriesQuery, productsQuery } from "@/lib/queries";
import { CategoryLineIcon } from "@/components/store/CategoryShowcase";
import { ProductGrid } from "@/components/store/ProductCard";
import {
  MinimalFilterIcon,
  ProductFilterSheet,
  SORT_OPTIONS,
  type ShopSortOption,
} from "@/components/store/ProductFilterSheet";
import { StatusBlock } from "@/components/store/PostCard";

const searchSchema = z.object({
  page: z.number().int().min(1).optional().catch(undefined),
  category: z.number().int().optional().catch(undefined),
  q: z.string().max(100).optional().catch(undefined),
  sort: z.enum(["new", "old", "popular", "rating", "price-asc", "price-desc"]).optional().catch(undefined),
  minPrice: z.number().min(0).optional().catch(undefined),
  maxPrice: z.number().min(0).optional().catch(undefined),
});

function toQuery(s: z.infer<typeof searchSchema>) {
  const sort: ShopSortOption = s.sort ?? "new";
  const orderby =
    sort === "popular"
      ? ("popularity" as const)
      : sort === "rating"
        ? ("rating" as const)
        : sort.startsWith("price")
          ? ("price" as const)
          : ("date" as const);

  const order = sort === "price-asc" || sort === "old" ? ("asc" as const) : ("desc" as const);

  return {
    page: s.page ?? 1,
    perPage: siteConfig.productsPerPage,
    category: s.category,
    search: s.q,
    minPrice: s.minPrice,
    maxPrice: s.maxPrice,
    orderby,
    order,
  };
}

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(productsQuery(toQuery(deps))),
      queryClient.ensureQueryData(categoriesQuery()),
    ]),
  head: () => ({
    meta: [
      { title: `Belanja semua produk | ${siteConfig.name}` },
      { name: "description", content: `Katalog lengkap ${siteConfig.name}: ${siteConfig.tagline}.` },
      { property: "og:title", content: `Belanja | ${siteConfig.name}` },
      { property: "og:description", content: `Katalog lengkap ${siteConfig.name}.` },
    ],
  }),
  component: Shop,
  errorComponent: () => <StatusBlock title="Katalog tidak dapat dimuat">Silakan muat ulang halaman.</StatusBlock>,
});

function Shop() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const { data } = useSuspenseQuery(productsQuery(toQuery(search)));
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const [filterOpen, setFilterOpen] = useState(false);

  const page = search.page ?? 1;
  const active = cats.find((c) => c.id === search.category);
  const hasPriceFilter = search.minPrice != null || search.maxPrice != null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold md:text-4xl">{active?.name ?? "All Items"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{data.total} produk</p>

      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <form
          className="flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            void navigate({ search: (p) => ({ ...p, q: q || undefined, page: undefined }) });
          }}
        >
          <input
            name="q"
            defaultValue={search.q}
            placeholder="Cari produk..."
            className="h-11 w-full rounded-2xl border border-transparent bg-secondary/85 px-5 text-sm outline-none transition-colors focus:border-border focus:bg-card"
          />
        </form>

        <div className="flex items-center gap-2">
          <select
            value={search.sort ?? "new"}
            onChange={(e) =>
              void navigate({ search: (p) => ({ ...p, sort: e.target.value as ShopSortOption, page: undefined }) })
            }
            className="h-11 flex-1 rounded-2xl border border-border/70 bg-card px-4 text-sm font-medium md:flex-none"
            aria-label="Urutkan produk"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className={`inline-flex h-11 items-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition-colors ${
              hasPriceFilter
                ? "border-primary bg-accent text-accent-foreground"
                : "border-border/70 bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <MinimalFilterIcon className="h-4 w-4" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {hasPriceFilter && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 font-semibold text-accent-foreground">
            Range Harga: {search.minPrice != null ? formatPrice(search.minPrice) : "Rp 0"} -{" "}
            {search.maxPrice != null ? formatPrice(search.maxPrice) : "Maks"}
            <button
              type="button"
              aria-label="Hapus filter range harga"
              onClick={() =>
                void navigate({
                  search: (p) => ({ ...p, minPrice: undefined, maxPrice: undefined, page: undefined }),
                })
              }
              className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-black/10"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        </div>
      )}

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <Link
          to="/shop"
          search={(p) => ({ ...p, category: undefined, page: undefined })}
          className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
            !search.category ? "bg-accent text-accent-foreground" : "bg-card text-foreground hover:bg-secondary"
          }`}
        >
          Semua
        </Link>
        {cats.map((c) => (
          <Link
            key={c.id}
            to="/shop"
            search={(p) => ({ ...p, category: c.id, page: undefined })}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
              search.category === c.id ? "bg-accent text-accent-foreground" : "bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <CategoryLineIcon name={c.name} slug={c.slug} className="h-3.5 w-3.5 shrink-0" />
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <ProductGrid products={data.items} />
      </div>

      {data.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3 text-sm">
          {page > 1 && (
            <Link to="/shop" search={(p) => ({ ...p, page: page - 1 })} className="rounded-xl bg-card px-4 py-2 font-medium">
              ← Sebelumnya
            </Link>
          )}
          <span className="text-muted-foreground">
            Halaman {page} / {data.totalPages}
          </span>
          {page < data.totalPages && (
            <Link to="/shop" search={(p) => ({ ...p, page: page + 1 })} className="rounded-xl bg-card px-4 py-2 font-medium">
              Berikutnya →
            </Link>
          )}
        </div>
      )}

      <ProductFilterSheet open={filterOpen} onOpenChange={setFilterOpen} initialValues={search} />
    </div>
  );
}
