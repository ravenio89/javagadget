import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { categoriesQuery } from "@/lib/queries";
import { formatPrice } from "@/lib/format";

export type ShopSortOption = "new" | "old" | "popular" | "rating" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { value: ShopSortOption; label: string }[] = [
  { value: "new", label: "Terbaru" },
  { value: "old", label: "Terlama" },
  { value: "popular", label: "Terlaris" },
  { value: "rating", label: "By Review" },
  { value: "price-asc", label: "Termurah" },
  { value: "price-desc", label: "Termahal" },
];

const PRICE_PRESETS: { label: string; min?: number; max?: number }[] = [
  { label: "< Rp 500rb", max: 500_000 },
  { label: "Rp 500rb - 2jt", min: 500_000, max: 2_000_000 },
  { label: "Rp 2jt - 5jt", min: 2_000_000, max: 5_000_000 },
  { label: "> Rp 5jt", min: 5_000_000 },
];

/** Minimalist 3-bar tapered filter line icon */
export function MinimalFilterIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 5.5h14" />
      <path d="M5.5 10h9" />
      <path d="M8 14.5h4" />
    </svg>
  );
}

export type ActiveFilterValues = {
  q?: string | undefined;
  category?: number | undefined;
  sort?: ShopSortOption | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
};

export function ProductFilterSheet({
  open,
  onOpenChange,
  initialValues,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: ActiveFilterValues;
}) {
  const navigate = useNavigate();
  const { data: categories = [] } = useQuery(categoriesQuery());

  const [sort, setSort] = useState<ShopSortOption>(initialValues?.sort ?? "new");
  const [category, setCategory] = useState<number | undefined>(initialValues?.category);
  const [minPrice, setMinPrice] = useState<string>(
    initialValues?.minPrice != null ? String(initialValues.minPrice) : "",
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    initialValues?.maxPrice != null ? String(initialValues.maxPrice) : "",
  );

  useEffect(() => {
    if (!open) return;
    setSort(initialValues?.sort ?? "new");
    setCategory(initialValues?.category);
    setMinPrice(initialValues?.minPrice != null ? String(initialValues.minPrice) : "");
    setMaxPrice(initialValues?.maxPrice != null ? String(initialValues.maxPrice) : "");
  }, [open, initialValues?.sort, initialValues?.category, initialValues?.minPrice, initialValues?.maxPrice]);

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault();
    const minVal = minPrice.trim() ? Number(minPrice.replace(/\D/g, "")) : undefined;
    const maxVal = maxPrice.trim() ? Number(maxPrice.replace(/\D/g, "")) : undefined;

    void navigate({
      to: "/shop",
      search: {
        q: initialValues?.q || undefined,
        category: category || undefined,
        sort: sort === "new" ? undefined : sort,
        minPrice: minVal && minVal > 0 ? minVal : undefined,
        maxPrice: maxVal && maxVal > 0 ? maxVal : undefined,
        page: undefined,
      },
    });
    onOpenChange(false);
  }

  function resetFilters() {
    setSort("new");
    setCategory(undefined);
    setMinPrice("");
    setMaxPrice("");
    void navigate({
      to: "/shop",
      search: {
        q: initialValues?.q || undefined,
        category: undefined,
        sort: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        page: undefined,
      },
    });
    onOpenChange(false);
  }

  const parsedMin = minPrice.trim() ? Number(minPrice.replace(/\D/g, "")) : 0;
  const parsedMax = maxPrice.trim() ? Number(maxPrice.replace(/\D/g, "")) : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        className="mx-auto flex h-[min(85dvh,calc(100dvh-5.5rem))] w-full max-w-none flex-col overflow-hidden md:h-auto md:max-h-[85dvh] md:max-w-2xl"
      >
        <SheetHeader>
          <SheetTitle>Filter &amp; Urutkan Produk</SheetTitle>
        </SheetHeader>

        <form onSubmit={applyFilters} className="mt-2 flex flex-1 flex-col gap-6 overflow-y-auto pr-1 pb-2">
          {/* Sort Options */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Urutkan</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SORT_OPTIONS.map((opt) => {
                const active = sort === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSort(opt.value)}
                    className={`h-11 rounded-xl border px-3.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border bg-background text-foreground hover:bg-secondary/70"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Range Harga (IDR)</p>
              {(parsedMin > 0 || parsedMax > 0) && (
                <span className="text-xs font-semibold text-foreground">
                  {parsedMin > 0 ? formatPrice(parsedMin) : "Rp 0"} -{" "}
                  {parsedMax > 0 ? formatPrice(parsedMax) : "Maks"}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="filter-min-price" className="block text-xs font-medium text-muted-foreground">
                  Harga Minimum
                </label>
                <input
                  id="filter-min-price"
                  type="text"
                  inputMode="numeric"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value.replace(/\D/g, ""))}
                  placeholder="Contoh: 500000"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:border-foreground"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="filter-max-price" className="block text-xs font-medium text-muted-foreground">
                  Harga Maksimum
                </label>
                <input
                  id="filter-max-price"
                  type="text"
                  inputMode="numeric"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ""))}
                  placeholder="Contoh: 5000000"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:border-foreground"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRICE_PRESETS.map((preset) => {
                const isSelected =
                  (preset.min ? String(preset.min) : "") === minPrice &&
                  (preset.max ? String(preset.max) : "") === maxPrice;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setMinPrice(preset.min ? String(preset.min) : "");
                      setMaxPrice(preset.max ? String(preset.max) : "");
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-accent text-accent-foreground"
                        : "bg-secondary text-foreground hover:bg-secondary/75"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Category Filter */}
          {categories.length > 0 && (
            <div className="space-y-2">
              <label
                htmlFor="filter-category"
                className="block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Kategori
              </label>
              <select
                id="filter-category"
                value={category ?? ""}
                onChange={(e) => setCategory(e.target.value ? Number(e.target.value) : undefined)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium outline-none focus:border-foreground"
              >
                <option value="">Semua kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-auto flex items-center gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
            <button
              type="submit"
              className="btn-store flex-1 bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Terapkan Filter
            </button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
