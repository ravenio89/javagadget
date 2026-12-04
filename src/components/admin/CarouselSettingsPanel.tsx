import { useQuery } from "@tanstack/react-query";
import { categoriesQuery } from "@/lib/queries";
import type {
  CarouselSlotKey,
  ProductCarouselConfig,
  StorefrontSettings,
} from "@/lib/storefront-settings.schema";
import { adminInput, Field, SectionCard, ToggleRow } from "./AdminFormControls";

type PatchFn = (updater: (prev: StorefrontSettings) => StorefrontSettings) => void;

const SLOT_LABELS: Record<CarouselSlotKey, { heading: string; description: string }> = {
  latest: {
    heading: "Latest Products Carousel",
    description: "Atur tampilan, sumber produk, jumlah slide, dan autoplay untuk carousel produk terbaru di beranda.",
  },
  trending: {
    heading: "Trending Products Carousel",
    description: "Atur tampilan, filter kategori/promo, dan perilaku slider untuk carousel produk trending.",
  },
  bestSeller: {
    heading: "Best Seller Products Carousel",
    description: "Atur tampilan, urutan popularitas, dan navigasi untuk carousel produk terlaris.",
  },
};

export function CarouselSettingsPanel({
  slot,
  settings,
  onPatch,
}: {
  slot: CarouselSlotKey;
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const { data: categories = [] } = useQuery(categoriesQuery());
  const cfg = settings.carousels[slot];
  const meta = SLOT_LABELS[slot];

  const setCfg = (patch: Partial<ProductCarouselConfig>) =>
    onPatch((prev) => ({
      ...prev,
      carousels: {
        ...prev.carousels,
        [slot]: { ...prev.carousels[slot], ...patch },
      },
    }));

  return (
    <div className="space-y-6">
      <SectionCard title={meta.heading} description={meta.description}>
        <ToggleRow
          label={`Tampilkan ${meta.heading} di Beranda`}
          checked={cfg.enabled}
          onChange={(enabled) => setCfg({ enabled })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Judul Section" htmlFor={`carousel-${slot}-title`}>
            <input
              id={`carousel-${slot}-title`}
              type="text"
              value={cfg.title}
              onChange={(e) => setCfg({ title: e.target.value })}
              className={adminInput}
            />
          </Field>
          <Field label="Subjudul (Opsional)" htmlFor={`carousel-${slot}-subtitle`}>
            <input
              id={`carousel-${slot}-subtitle`}
              type="text"
              value={cfg.subtitle}
              onChange={(e) => setCfg({ subtitle: e.target.value })}
              className={adminInput}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Jumlah Produk (4-20)" htmlFor={`carousel-${slot}-count`}>
            <input
              id={`carousel-${slot}-count`}
              type="number"
              min={4}
              max={20}
              value={cfg.itemCount}
              onChange={(e) =>
                setCfg({ itemCount: Math.min(20, Math.max(4, Number(e.target.value) || 10)) })
              }
              className={adminInput}
            />
          </Field>
          <Field label="Kolom Tampil di Desktop" htmlFor={`carousel-${slot}-cols`}>
            <select
              id={`carousel-${slot}-cols`}
              value={cfg.visibleDesktop}
              onChange={(e) => setCfg({ visibleDesktop: e.target.value as "3" | "4" | "5" })}
              className={adminInput}
            >
              <option value="3">3 produk per baris</option>
              <option value="4">4 produk per baris</option>
              <option value="5">5 produk per baris</option>
            </select>
          </Field>
          <Field label="Filter Kategori (Opsional)" htmlFor={`carousel-${slot}-cat`}>
            <select
              id={`carousel-${slot}-cat`}
              value={cfg.categoryId ?? ""}
              onChange={(e) => setCfg({ categoryId: e.target.value ? Number(e.target.value) : null })}
              className={adminInput}
            >
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Sumber Data & Filter Produk"
        description="Tentukan cara pengurutan dan penyaringan produk dari WooCommerce untuk carousel ini."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Urutkan Berdasarkan" htmlFor={`carousel-${slot}-orderby`}>
            <select
              id={`carousel-${slot}-orderby`}
              value={cfg.orderby}
              onChange={(e) =>
                setCfg({ orderby: e.target.value as "date" | "popularity" | "rating" | "price" })
              }
              className={adminInput}
            >
              <option value="date">Tanggal Rilis (Terbaru)</option>
              <option value="popularity">Popularitas / Penjualan (Best Seller)</option>
              <option value="rating">Rating / Minat (Trending)</option>
              <option value="price">Harga</option>
            </select>
          </Field>
          <Field label="Arah Urutan" htmlFor={`carousel-${slot}-order`}>
            <select
              id={`carousel-${slot}-order`}
              value={cfg.order}
              onChange={(e) => setCfg({ order: e.target.value as "desc" | "asc" })}
              className={adminInput}
            >
              <option value="desc">Menurun (Tertinggi / Terbaru)</option>
              <option value="asc">Menaik (Terendah / Terlama)</option>
            </select>
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleRow
            label="Hanya Produk Unggulan (Featured)"
            checked={cfg.featuredOnly}
            onChange={(featuredOnly) => setCfg({ featuredOnly })}
          />
          <ToggleRow
            label="Hanya Produk Promo (On Sale)"
            checked={cfg.onSaleOnly}
            onChange={(onSaleOnly) => setCfg({ onSaleOnly })}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Navigasi, Autoplay & Tautan Lihat Semua"
        description="Kontrol animasi geser, tombol panah, indikator titik, dan tautan katalog."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleRow
            label="Aktifkan Autoplay"
            description="Dilengkapi tombol jeda (pause) untuk aksesibilitas."
            checked={cfg.autoplay}
            onChange={(autoplay) => setCfg({ autoplay })}
          />
          <ToggleRow
            label="Loop Tanpa Batas"
            checked={cfg.loop}
            onChange={(loop) => setCfg({ loop })}
          />
          <ToggleRow
            label="Tampilkan Tombol Panah Kiri/Kanan"
            checked={cfg.showArrows}
            onChange={(showArrows) => setCfg({ showArrows })}
          />
          <ToggleRow
            label="Tampilkan Indikator Titik"
            checked={cfg.showDots}
            onChange={(showDots) => setCfg({ showDots })}
          />
          <ToggleRow
            label="Tampilkan Tautan Lihat Semua"
            checked={cfg.showViewAll}
            onChange={(showViewAll) => setCfg({ showViewAll })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Interval Autoplay (ms)" htmlFor={`carousel-${slot}-interval`}>
            <input
              id={`carousel-${slot}-interval`}
              type="number"
              min={3000}
              max={15000}
              step={500}
              value={cfg.intervalMs}
              onChange={(e) =>
                setCfg({
                  intervalMs: Math.min(15000, Math.max(3000, Number(e.target.value) || 5500)),
                })
              }
              className={adminInput}
            />
          </Field>
          <Field label="Label Lihat Semua" htmlFor={`carousel-${slot}-va-label`}>
            <input
              id={`carousel-${slot}-va-label`}
              type="text"
              value={cfg.viewAllLabel}
              onChange={(e) => setCfg({ viewAllLabel: e.target.value })}
              className={adminInput}
            />
          </Field>
          <Field label="URL Lihat Semua" htmlFor={`carousel-${slot}-va-href`}>
            <input
              id={`carousel-${slot}-va-href`}
              type="text"
              value={cfg.viewAllHref}
              onChange={(e) => setCfg({ viewAllHref: e.target.value })}
              placeholder="/shop"
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>
    </div>
  );
}
