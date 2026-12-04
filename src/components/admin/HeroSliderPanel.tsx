import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { HeroSlideItem, StorefrontSettings } from "@/lib/storefront-settings.schema";
import { adminInput, adminTextarea, Field, SectionCard, ToggleRow } from "./AdminFormControls";

type PatchFn = (updater: (prev: StorefrontSettings) => StorefrontSettings) => void;

export function HeroSliderPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const slider = settings.heroSlider;
  const setSlider = (patch: Partial<StorefrontSettings["heroSlider"]>) =>
    onPatch((prev) => ({
      ...prev,
      heroSlider: { ...prev.heroSlider, ...patch },
    }));

  function updateSlide(idx: number, patch: Partial<HeroSlideItem>) {
    setSlider({
      slides: slider.slides.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function moveSlide(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= slider.slides.length) return;
    const copy = [...slider.slides];
    const [moved] = copy.splice(idx, 1);
    if (!moved) return;
    copy.splice(target, 0, moved);
    setSlider({ slides: copy });
  }

  function removeSlide(idx: number) {
    if (slider.slides.length <= 1) return;
    setSlider({ slides: slider.slides.filter((_, i) => i !== idx) });
  }

  function addSlide() {
    if (slider.slides.length >= 8) return;
    setSlider({
      slides: [
        ...slider.slides,
        {
          id: `slide-${Date.now()}`,
          eyebrow: "",
          title: `Promo Slide ${slider.slides.length + 1}`,
          subtitle: "Tambahkan ringkasan penawaran atau kategori unggulan di sini.",
          imageUrl: "",
          imageAlt: `Banner ${slider.slides.length + 1}`,
          primaryCtaLabel: "Lihat produk",
          primaryCtaHref: "/shop",
          secondaryCtaLabel: "",
          secondaryCtaHref: "",
          textAlign: "left",
          overlayOpacity: 55,
        },
      ],
    });
  }

  return (
    <div className="space-y-6">
      <SectionCard
        title="Pengaturan Umum Hero Slider"
        description="Kontrol perilaku transisi, autoplay, navigasi panah, dan tinggi hero banner di beranda."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleRow
            label="Tampilkan Hero Slider di Beranda"
            checked={slider.enabled}
            onChange={(enabled) => setSlider({ enabled })}
          />
          <ToggleRow
            label="Autoplay Slide"
            description="Dilengkapi tombol jeda (pause) agar ramah aksesibilitas."
            checked={slider.autoplay}
            onChange={(autoplay) => setSlider({ autoplay })}
          />
          <ToggleRow
            label="Tampilkan Tombol Panah Kiri/Kanan"
            checked={slider.showArrows}
            onChange={(showArrows) => setSlider({ showArrows })}
          />
          <ToggleRow
            label="Tampilkan Indikator Titik Slide"
            checked={slider.showDots}
            onChange={(showDots) => setSlider({ showDots })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tinggi Hero Banner" htmlFor="hero-height">
            <select
              id="hero-height"
              value={slider.height}
              onChange={(e) => setSlider({ height: e.target.value as "compact" | "standard" | "tall" })}
              className={adminInput}
            >
              <option value="compact">Compact</option>
              <option value="standard">Standard</option>
              <option value="tall">Tall</option>
            </select>
          </Field>
          <Field label="Interval Autoplay (milidetik)" htmlFor="hero-interval" hint="3000 ms (3 detik) s/d 15000 ms">
            <input
              id="hero-interval"
              type="number"
              min={3000}
              max={15000}
              step={500}
              value={slider.intervalMs}
              onChange={(e) =>
                setSlider({
                  intervalMs: Math.min(15000, Math.max(3000, Number(e.target.value) || 6000)),
                })
              }
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title={`Daftar Slide (${slider.slides.length}/8)`}
        description="Atur konten, gambar latar, overlay kontras, dan tautan tombol untuk setiap slide."
      >
        <div className="space-y-5">
          {slider.slides.map((slide, idx) => (
            <div key={slide.id} className="space-y-4 rounded-xl border border-border bg-background/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <p className="font-display text-sm font-bold text-foreground">
                  Slide #{idx + 1}: {slide.title || "(Tanpa judul)"}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSlide(idx, -1)}
                    aria-label={`Naikkan slide ${idx + 1}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-secondary disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === slider.slides.length - 1}
                    onClick={() => moveSlide(idx, 1)}
                    aria-label={`Turunkan slide ${idx + 1}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-secondary disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={slider.slides.length <= 1}
                    onClick={() => removeSlide(idx)}
                    aria-label={`Hapus slide ${idx + 1}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-destructive hover:bg-destructive/10 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Label Atas / Eyebrow (Opsional)">
                  <input
                    type="text"
                    value={slide.eyebrow}
                    onChange={(e) => updateSlide(idx, { eyebrow: e.target.value })}
                    placeholder="JavaGadget"
                    className={adminInput}
                  />
                </Field>
                <Field label="Judul Utama Slide">
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(e) => updateSlide(idx, { title: e.target.value })}
                    className={adminInput}
                  />
                </Field>
              </div>

              <Field label="Subjudul / Deskripsi">
                <textarea
                  rows={2}
                  value={slide.subtitle}
                  onChange={(e) => updateSlide(idx, { subtitle: e.target.value })}
                  className={adminTextarea}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="URL Gambar Banner (Opsional)"
                  hint="Kosongkan untuk memakai latar warna primer brand."
                >
                  <input
                    type="url"
                    value={slide.imageUrl}
                    onChange={(e) => updateSlide(idx, { imageUrl: e.target.value })}
                    placeholder="https://store.javagadget.com/wp-content/uploads/banner-1.jpg"
                    className={adminInput}
                  />
                </Field>
                <Field label="Alt Text Gambar">
                  <input
                    type="text"
                    value={slide.imageAlt}
                    onChange={(e) => updateSlide(idx, { imageAlt: e.target.value })}
                    placeholder="Deskripsi singkat gambar banner"
                    className={adminInput}
                  />
                </Field>
              </div>

              {slide.imageUrl && (
                <div className="relative h-28 overflow-hidden rounded-lg border border-border bg-secondary">
                  <img
                    src={slide.imageUrl}
                    alt={slide.imageAlt || slide.title}
                    width={640}
                    height={160}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: `rgb(0 0 0 / ${slide.overlayOpacity / 100})` }}
                  />
                  <span className="absolute bottom-2 left-3 text-xs font-semibold text-white">
                    Pratinjau overlay ({slide.overlayOpacity}%)
                  </span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Label CTA Utama">
                  <input
                    type="text"
                    value={slide.primaryCtaLabel}
                    onChange={(e) => updateSlide(idx, { primaryCtaLabel: e.target.value })}
                    className={adminInput}
                  />
                </Field>
                <Field label="Tautan CTA Utama">
                  <input
                    type="text"
                    value={slide.primaryCtaHref}
                    onChange={(e) => updateSlide(idx, { primaryCtaHref: e.target.value })}
                    placeholder="/shop"
                    className={adminInput}
                  />
                </Field>
                <Field label="Label CTA Sekunder (Opsional)">
                  <input
                    type="text"
                    value={slide.secondaryCtaLabel}
                    onChange={(e) => updateSlide(idx, { secondaryCtaLabel: e.target.value })}
                    className={adminInput}
                  />
                </Field>
                <Field label="Tautan CTA Sekunder (Opsional)">
                  <input
                    type="text"
                    value={slide.secondaryCtaHref}
                    onChange={(e) => updateSlide(idx, { secondaryCtaHref: e.target.value })}
                    placeholder="/blog"
                    className={adminInput}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Perataan Teks">
                  <select
                    value={slide.textAlign}
                    onChange={(e) => updateSlide(idx, { textAlign: e.target.value as "left" | "center" })}
                    className={adminInput}
                  >
                    <option value="left">Rata kiri</option>
                    <option value="center">Rata tengah</option>
                  </select>
                </Field>
                <Field label={`Gelap Overlay Latar (${slide.overlayOpacity}%)`}>
                  <input
                    type="range"
                    min={0}
                    max={90}
                    step={5}
                    value={slide.overlayOpacity}
                    onChange={(e) => updateSlide(idx, { overlayOpacity: Number(e.target.value) })}
                    className="mt-2.5 w-full accent-primary"
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={slider.slides.length >= 8}
          onClick={addSlide}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary disabled:opacity-40"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Slide Baru
        </button>
      </SectionCard>
    </div>
  );
}
