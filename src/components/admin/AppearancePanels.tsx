import { ExternalLink } from "lucide-react";
import type { StorefrontSettings } from "@/lib/storefront-settings.schema";
import { adminInput, adminTextarea, ColorField, Field, SectionCard, ToggleRow } from "./AdminFormControls";

type PatchFn = (updater: (prev: StorefrontSettings) => StorefrontSettings) => void;

const COLOR_PRESETS: {
  name: string;
  colors: StorefrontSettings["appearance"]["general"]["colors"];
}[] = [
  {
    name: "Botanical Lime (Default)",
    colors: {
      primary: "#0d0e0c",
      primaryForeground: "#f9faf8",
      accent: "#c5e58b",
      accentForeground: "#0d0e0c",
      background: "#f1f2ee",
      foreground: "#0d0e0c",
      card: "#f9faf8",
      border: "#dfe2da",
      sale: "#d95338",
      success: "#2f7d4b",
    },
  },
  {
    name: "Slate Cobalt",
    colors: {
      primary: "#0f2942",
      primaryForeground: "#f8fafc",
      accent: "#f59e0b",
      accentForeground: "#0f172a",
      background: "#f8fafc",
      foreground: "#0f172a",
      card: "#ffffff",
      border: "#dbe3ec",
      sale: "#dc2626",
      success: "#16a34a",
    },
  },
  {
    name: "Warm Graphite",
    colors: {
      primary: "#231f1d",
      primaryForeground: "#faf7f2",
      accent: "#d97706",
      accentForeground: "#ffffff",
      background: "#f7f4ef",
      foreground: "#1f1b18",
      card: "#ffffff",
      border: "#e2dbd0",
      sale: "#c2410c",
      success: "#15803d",
    },
  },
];

export function AppearanceGeneralPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const gen = settings.appearance.general;
  const setGeneral = (patch: Partial<StorefrontSettings["appearance"]["general"]>) =>
    onPatch((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, general: { ...prev.appearance.general, ...patch } },
    }));

  const setColor = (key: keyof typeof gen.colors, value: string) =>
    setGeneral({ colors: { ...gen.colors, [key]: value } });

  const previewRadius =
    gen.buttons.shape === "pill" ? "9999px" : gen.buttons.shape === "rounded" ? "0.625rem" : "0.1875rem";

  return (
    <div className="space-y-6">
      <SectionCard
        title="Color Scheme"
        description="Warna utama dan aksen storefront. Perubahan langsung diterapkan ke CSS token halaman."
      >
        <div className="flex flex-wrap items-center gap-2 pb-1">
          <span className="text-xs font-semibold text-muted-foreground">Preset cepat:</span>
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setGeneral({ colors: preset.colors })}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-secondary"
            >
              <span
                className="h-3 w-3 rounded-full border border-border"
                style={{ backgroundColor: preset.colors.primary }}
                aria-hidden="true"
              />
              <span
                className="h-3 w-3 rounded-full border border-border"
                style={{ backgroundColor: preset.colors.accent }}
                aria-hidden="true"
              />
              {preset.name}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ColorField label="Primary" value={gen.colors.primary} onChange={(v) => setColor("primary", v)} />
          <ColorField
            label="Primary Text"
            value={gen.colors.primaryForeground}
            onChange={(v) => setColor("primaryForeground", v)}
          />
          <ColorField label="Accent" value={gen.colors.accent} onChange={(v) => setColor("accent", v)} />
          <ColorField
            label="Accent Text"
            value={gen.colors.accentForeground}
            onChange={(v) => setColor("accentForeground", v)}
          />
          <ColorField label="Background" value={gen.colors.background} onChange={(v) => setColor("background", v)} />
          <ColorField label="Foreground Text" value={gen.colors.foreground} onChange={(v) => setColor("foreground", v)} />
          <ColorField label="Card Surface" value={gen.colors.card} onChange={(v) => setColor("card", v)} />
          <ColorField label="Border" value={gen.colors.border} onChange={(v) => setColor("border", v)} />
          <ColorField label="Sale / Promo" value={gen.colors.sale} onChange={(v) => setColor("sale", v)} />
          <ColorField label="Success" value={gen.colors.success} onChange={(v) => setColor("success", v)} />
        </div>
      </SectionCard>

      <SectionCard
        title="Typography"
        description="Pilih kombinasi font heading (display) dan teks isi (body) yang dimuat dari Google Fonts."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Display / Heading Font" htmlFor="font-display">
            <select
              id="font-display"
              value={gen.typography.displayFont}
              onChange={(e) =>
                setGeneral({
                  typography: {
                    ...gen.typography,
                    displayFont: e.target.value as typeof gen.typography.displayFont,
                  },
                })
              }
              className={adminInput}
            >
              <option value="Sora">Sora</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Outfit">Outfit</option>
              <option value="DM Sans">DM Sans</option>
              <option value="Bricolage Grotesque">Bricolage Grotesque</option>
            </select>
          </Field>
          <Field label="Body Font" htmlFor="font-body">
            <select
              id="font-body"
              value={gen.typography.bodyFont}
              onChange={(e) =>
                setGeneral({
                  typography: {
                    ...gen.typography,
                    bodyFont: e.target.value as typeof gen.typography.bodyFont,
                  },
                })
              }
              className={adminInput}
            >
              <option value="Manrope">Manrope</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="DM Sans">DM Sans</option>
              <option value="Instrument Sans">Instrument Sans</option>
              <option value="Nunito Sans">Nunito Sans</option>
            </select>
          </Field>
          <Field label="Ukuran Font Dasar (px)" htmlFor="font-base-size">
            <input
              id="font-base-size"
              type="number"
              min={14}
              max={18}
              value={gen.typography.baseFontSizePx}
              onChange={(e) =>
                setGeneral({
                  typography: {
                    ...gen.typography,
                    baseFontSizePx: Math.min(18, Math.max(14, Number(e.target.value) || 16)),
                  },
                })
              }
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Buttons & Radius"
        description="Bentuk tombol utama dan kelengkungan sudut komponen di seluruh storefront."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Bentuk Tombol" htmlFor="btn-shape">
            <select
              id="btn-shape"
              value={gen.buttons.shape}
              onChange={(e) =>
                setGeneral({
                  buttons: { ...gen.buttons, shape: e.target.value as "pill" | "rounded" | "square" },
                })
              }
              className={adminInput}
            >
              <option value="pill">Pill (Bulat penuh)</option>
              <option value="rounded">Rounded (Sudut tumpul)</option>
              <option value="square">Square (Tajam)</option>
            </select>
          </Field>
          <Field label="Ukuran Tombol" htmlFor="btn-size">
            <select
              id="btn-size"
              value={gen.buttons.size}
              onChange={(e) =>
                setGeneral({
                  buttons: { ...gen.buttons, size: e.target.value as "compact" | "standard" | "large" },
                })
              }
              className={adminInput}
            >
              <option value="compact">Compact (40px)</option>
              <option value="standard">Standard (46px)</option>
              <option value="large">Large (52px)</option>
            </select>
          </Field>
          <Field label={`Radius Kartu (${gen.borderRadiusRem}rem)`} htmlFor="card-radius">
            <input
              id="card-radius"
              type="range"
              min={0}
              max={1.5}
              step={0.125}
              value={gen.borderRadiusRem}
              onChange={(e) => setGeneral({ borderRadiusRem: Number(e.target.value) })}
              className="mt-2.5 w-full accent-primary"
            />
          </Field>
        </div>

        <ToggleRow
          label="Teks Tombol Huruf Kapital (Uppercase)"
          checked={gen.buttons.uppercase}
          onChange={(uppercase) => setGeneral({ buttons: { ...gen.buttons, uppercase } })}
        />

        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: gen.colors.background,
            borderColor: gen.colors.border,
            borderRadius: `${gen.borderRadiusRem}rem`,
          }}
        >
          <p className="mb-3 text-xs font-semibold" style={{ color: gen.colors.foreground }}>
            Pratinjau langsung warna &amp; tombol
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center px-5 py-2.5 text-xs font-bold"
              style={{
                backgroundColor: gen.colors.primary,
                color: gen.colors.primaryForeground,
                borderRadius: previewRadius,
                textTransform: gen.buttons.uppercase ? "uppercase" : "none",
              }}
            >
              Tambah ke keranjang
            </span>
            <span
              className="inline-flex items-center px-5 py-2.5 text-xs font-bold"
              style={{
                backgroundColor: gen.colors.accent,
                color: gen.colors.accentForeground,
                borderRadius: previewRadius,
                textTransform: gen.buttons.uppercase ? "uppercase" : "none",
              }}
            >
              Mulai belanja
            </span>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export function ProductSinglePanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const ps = settings.appearance.productSingle;
  const setPs = (patch: Partial<StorefrontSettings["appearance"]["productSingle"]>) =>
    onPatch((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, productSingle: { ...prev.appearance.productSingle, ...patch } },
    }));

  return (
    <SectionCard
      title="Product Single Settings"
      description="Atur tata letak galeri, elemen informasi, dan tombol aksi pada halaman detail produk (/product/:slug)."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Posisi Thumbnail Galeri" htmlFor="ps-gallery">
          <select
            id="ps-gallery"
            value={ps.galleryLayout}
            onChange={(e) => setPs({ galleryLayout: e.target.value as "bottom" | "side" })}
            className={adminInput}
          >
            <option value="bottom">Di bawah gambar utama</option>
            <option value="side">Di samping kiri gambar utama (Desktop)</option>
          </select>
        </Field>
        <Field label="Label Tombol Tambah ke Keranjang" htmlFor="ps-cta">
          <input
            id="ps-cta"
            type="text"
            value={ps.addToCartLabel}
            onChange={(e) => setPs({ addToCartLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Label Stok Habis" htmlFor="ps-oos">
          <input
            id="ps-oos"
            type="text"
            value={ps.outOfStockLabel}
            onChange={(e) => setPs({ outOfStockLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Label Tombol Tanya WhatsApp" htmlFor="ps-wa-label">
          <input
            id="ps-wa-label"
            type="text"
            value={ps.whatsAppButtonLabel}
            onChange={(e) => setPs({ whatsAppButtonLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ToggleRow
          label="Tampilkan Badge Kategori"
          checked={ps.showCategories}
          onChange={(showCategories) => setPs({ showCategories })}
        />
        <ToggleRow
          label="Tampilkan Status Stok"
          checked={ps.showStockStatus}
          onChange={(showStockStatus) => setPs({ showStockStatus })}
        />
        <ToggleRow
          label="Tampilkan Tombol Wishlist"
          checked={ps.showWishlistButton}
          onChange={(showWishlistButton) => setPs({ showWishlistButton })}
        />
        <ToggleRow
          label="Tampilkan Deskripsi Singkat"
          checked={ps.showShortDescription}
          onChange={(showShortDescription) => setPs({ showShortDescription })}
        />
        <ToggleRow
          label="Tampilkan Deskripsi Lengkap"
          checked={ps.showFullDescription}
          onChange={(showFullDescription) => setPs({ showFullDescription })}
        />
        <ToggleRow
          label="Tampilkan Tombol Tanya via WhatsApp"
          description="Muncul otomatis bila Nomor WhatsApp di Footer Settings diisi."
          checked={ps.showWhatsAppOrderButton}
          onChange={(showWhatsAppOrderButton) => setPs({ showWhatsAppOrderButton })}
        />
      </div>
    </SectionCard>
  );
}

export function CheckoutSettingsPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const co = settings.appearance.checkout;
  const setCo = (patch: Partial<StorefrontSettings["appearance"]["checkout"]>) =>
    onPatch((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, checkout: { ...prev.appearance.checkout, ...patch } },
    }));

  return (
    <SectionCard
      title="Checkout Page Settings"
      description="Konfigurasi tampilan form checkout, kalkulator ongkir Biteship, dan validasi input di halaman /cart."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Judul Halaman Checkout" htmlFor="co-title">
          <input
            id="co-title"
            type="text"
            value={co.pageTitle}
            onChange={(e) => setCo({ pageTitle: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Label Tombol Checkout" htmlFor="co-submit">
          <input
            id="co-submit"
            type="text"
            value={co.submitButtonLabel}
            onChange={(e) => setCo({ submitButtonLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
      </div>

      <Field label="Catatan Keamanan di Bawah Tombol Checkout" htmlFor="co-note">
        <input
          id="co-note"
          type="text"
          value={co.securityNote}
          onChange={(e) => setCo({ securityNote: e.target.value })}
          className={adminInput}
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <ToggleRow
          label="Tampilkan Info Asal Pengiriman (Semarang 50614)"
          checked={co.showOriginBadge}
          onChange={(showOriginBadge) => setCo({ showOriginBadge })}
        />
        <ToggleRow
          label="Aktifkan Kalkulator Ongkir Biteship"
          checked={co.showShippingCalculator}
          onChange={(showShippingCalculator) => setCo({ showShippingCalculator })}
        />
        <ToggleRow
          label="Tampilkan Kolom Catatan Pesanan"
          checked={co.showOrderNotes}
          onChange={(showOrderNotes) => setCo({ showOrderNotes })}
        />
        <ToggleRow
          label="Wajib Isi Nomor WhatsApp / Telepon"
          checked={co.requirePhone}
          onChange={(requirePhone) => setCo({ requirePhone })}
        />
        <ToggleRow
          label="Wajib Isi Kode Pos 5 Digit"
          checked={co.requirePostcode}
          onChange={(requirePostcode) => setCo({ requirePostcode })}
        />
      </div>
    </SectionCard>
  );
}

export function PaymentSettingsPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const pay = settings.appearance.payment;
  const setPay = (patch: Partial<StorefrontSettings["appearance"]["payment"]>) =>
    onPatch((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, payment: { ...prev.appearance.payment, ...patch } },
    }));

  return (
    <SectionCard
      title="Payment Page Settings"
      description="Atur alur setelah pesanan dibuat: langsung ke gateway WooCommerce atau tampilkan halaman instruksi pembayaran (/checkout/payment)."
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/40 px-3.5 py-2.5 text-xs">
        <span className="text-muted-foreground">Halaman pembayaran dapat dilihat langsung di rute /checkout/payment.</span>
        <a
          href="/checkout/payment"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-foreground underline"
        >
          Pratinjau halaman <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Alur Pembayaran Setelah Checkout" htmlFor="pay-mode">
          <select
            id="pay-mode"
            value={pay.mode}
            onChange={(e) =>
              setPay({ mode: e.target.value as "woocommerce_redirect" | "custom_payment_page" })
            }
            className={adminInput}
          >
            <option value="woocommerce_redirect">Redirect langsung ke WooCommerce Payment URL</option>
            <option value="custom_payment_page">Tampilkan Halaman Pembayaran Kustom (/checkout/payment)</option>
          </select>
        </Field>
        <Field label="Judul Halaman Pembayaran" htmlFor="pay-title">
          <input
            id="pay-title"
            type="text"
            value={pay.pageTitle}
            onChange={(e) => setPay({ pageTitle: e.target.value })}
            className={adminInput}
          />
        </Field>
      </div>

      <Field label="Subjudul" htmlFor="pay-subtitle">
        <input
          id="pay-subtitle"
          type="text"
          value={pay.subtitle}
          onChange={(e) => setPay({ subtitle: e.target.value })}
          className={adminInput}
        />
      </Field>

      <Field label="Instruksi Pembayaran" htmlFor="pay-instructions">
        <textarea
          id="pay-instructions"
          rows={3}
          value={pay.instructions}
          onChange={(e) => setPay({ instructions: e.target.value })}
          className={adminTextarea}
        />
      </Field>

      <Field
        label="Info Rekening / Transfer Manual (Opsional)"
        htmlFor="pay-bank"
        hint="Ditampilkan sebagai blok informasi rekening bank jika diisi."
      >
        <textarea
          id="pay-bank"
          rows={3}
          value={pay.bankAccountsNote}
          onChange={(e) => setPay({ bankAccountsNote: e.target.value })}
          placeholder="BCA 1234567890 a.n. JavaGadget"
          className={adminTextarea}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Label Tombol Bayar Gateway" htmlFor="pay-btn">
          <input
            id="pay-btn"
            type="text"
            value={pay.payButtonLabel}
            onChange={(e) => setPay({ payButtonLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Label Tombol Konfirmasi WhatsApp" htmlFor="pay-wa-btn">
          <input
            id="pay-wa-btn"
            type="text"
            value={pay.whatsAppConfirmLabel}
            onChange={(e) => setPay({ whatsAppConfirmLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
      </div>

      <ToggleRow
        label="Tampilkan Tombol Konfirmasi via WhatsApp"
        checked={pay.showWhatsAppConfirm}
        onChange={(showWhatsAppConfirm) => setPay({ showWhatsAppConfirm })}
      />
    </SectionCard>
  );
}

export function SuccessSettingsPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const suc = settings.appearance.success;
  const setSuc = (patch: Partial<StorefrontSettings["appearance"]["success"]>) =>
    onPatch((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, success: { ...prev.appearance.success, ...patch } },
    }));

  return (
    <SectionCard
      title="Success Page Settings"
      description="Atur konten halaman konfirmasi pesanan selesai (/checkout/success)."
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/40 px-3.5 py-2.5 text-xs">
        <span className="text-muted-foreground">Halaman sukses pesanan dapat dilihat langsung di /checkout/success.</span>
        <a
          href="/checkout/success"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-foreground underline"
        >
          Pratinjau halaman <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Judul Halaman Sukses" htmlFor="suc-title">
          <input
            id="suc-title"
            type="text"
            value={suc.pageTitle}
            onChange={(e) => setSuc({ pageTitle: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Subjudul" htmlFor="suc-subtitle">
          <input
            id="suc-subtitle"
            type="text"
            value={suc.subtitle}
            onChange={(e) => setSuc({ subtitle: e.target.value })}
            className={adminInput}
          />
        </Field>
      </div>

      <Field label="Pesan Lanjutan" htmlFor="suc-message">
        <textarea
          id="suc-message"
          rows={3}
          value={suc.message}
          onChange={(e) => setSuc({ message: e.target.value })}
          className={adminTextarea}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Label CTA Utama" htmlFor="suc-cta1-label">
          <input
            id="suc-cta1-label"
            type="text"
            value={suc.primaryCtaLabel}
            onChange={(e) => setSuc({ primaryCtaLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Tujuan CTA Utama" htmlFor="suc-cta1-href">
          <input
            id="suc-cta1-href"
            type="text"
            value={suc.primaryCtaHref}
            onChange={(e) => setSuc({ primaryCtaHref: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Label CTA Sekunder" htmlFor="suc-cta2-label">
          <input
            id="suc-cta2-label"
            type="text"
            value={suc.secondaryCtaLabel}
            onChange={(e) => setSuc({ secondaryCtaLabel: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Tujuan CTA Sekunder" htmlFor="suc-cta2-href">
          <input
            id="suc-cta2-href"
            type="text"
            value={suc.secondaryCtaHref}
            onChange={(e) => setSuc({ secondaryCtaHref: e.target.value })}
            className={adminInput}
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ToggleRow
          label="Tampilkan Ringkasan Nomor & Total Pesanan"
          checked={suc.showOrderSummary}
          onChange={(showOrderSummary) => setSuc({ showOrderSummary })}
        />
        <ToggleRow
          label="Tampilkan Tombol Konfirmasi WhatsApp"
          checked={suc.showWhatsAppButton}
          onChange={(showWhatsAppButton) => setSuc({ showWhatsAppButton })}
        />
      </div>
    </SectionCard>
  );
}
