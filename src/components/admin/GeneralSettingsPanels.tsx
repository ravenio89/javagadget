import type { StorefrontSettings } from "@/lib/storefront-settings.schema";
import { adminInput, adminTextarea, Field, LinkListEditor, SectionCard, ToggleRow } from "./AdminFormControls";

type PatchFn = (updater: (prev: StorefrontSettings) => StorefrontSettings) => void;

export function HeaderSettingsPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const header = settings.general.header;
  const setHeader = (patch: Partial<StorefrontSettings["general"]["header"]>) =>
    onPatch((prev) => ({
      ...prev,
      general: { ...prev.general, header: { ...prev.general.header, ...patch } },
    }));

  return (
    <div className="space-y-6">
      <SectionCard
        title="Logo & Identitas Header"
        description="Atur tampilan logo pada bar navigasi utama storefront."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipe Logo" htmlFor="header-logo-type">
            <select
              id="header-logo-type"
              value={header.logoType}
              onChange={(e) => setHeader({ logoType: e.target.value as "text" | "image" })}
              className={adminInput}
            >
              <option value="text">Teks Brand</option>
              <option value="image">Gambar Logo (URL)</option>
            </select>
          </Field>
          <Field label="Teks Logo / Alt Text" htmlFor="header-logo-text">
            <input
              id="header-logo-text"
              type="text"
              value={header.logoText}
              onChange={(e) => setHeader({ logoText: e.target.value })}
              placeholder="JavaGadget"
              className={adminInput}
            />
          </Field>
        </div>

        {header.logoType === "image" && (
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <Field
              label="URL Gambar Logo"
              htmlFor="header-logo-url"
              hint="Gunakan URL HTTPS (PNG, SVG, atau WebP transparan)."
            >
              <input
                id="header-logo-url"
                type="url"
                value={header.logoImageUrl}
                onChange={(e) => setHeader({ logoImageUrl: e.target.value })}
                placeholder="https://store.javagadget.com/wp-content/uploads/logo.png"
                className={adminInput}
              />
            </Field>
            <Field label="Tinggi Logo (px)" htmlFor="header-logo-height">
              <input
                id="header-logo-height"
                type="number"
                min={20}
                max={80}
                value={header.logoHeightPx}
                onChange={(e) => setHeader({ logoHeightPx: Number(e.target.value) || 32 })}
                className={adminInput}
              />
            </Field>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <ToggleRow
            label="Tampilkan Titik Aksen di Logo Teks"
            checked={header.showAccentDot}
            onChange={(showAccentDot) => setHeader({ showAccentDot })}
          />
          <ToggleRow
            label="Sticky Header saat Scroll"
            checked={header.sticky}
            onChange={(sticky) => setHeader({ sticky })}
          />
          <ToggleRow
            label="Tampilkan Tombol Pencarian"
            checked={header.showSearchLink}
            onChange={(showSearchLink) => setHeader({ showSearchLink })}
          />
          <ToggleRow
            label="Tampilkan Tombol Akun (Desktop)"
            checked={header.showAccountButton}
            onChange={(showAccountButton) => setHeader({ showAccountButton })}
          />
          <ToggleRow
            label="Tampilkan Tombol Keranjang (Desktop)"
            checked={header.showCartButton}
            onChange={(showCartButton) => setHeader({ showCartButton })}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Announcement Bar"
        description="Banner info singkat di bagian paling atas header (misalnya info promo atau jadwal pengiriman)."
      >
        <ToggleRow
          label="Aktifkan Announcement Bar"
          checked={header.announcementEnabled}
          onChange={(announcementEnabled) => setHeader({ announcementEnabled })}
        />
        {header.announcementEnabled && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Teks Pengumuman" htmlFor="header-announcement-text">
              <input
                id="header-announcement-text"
                type="text"
                value={header.announcementText}
                onChange={(e) => setHeader({ announcementText: e.target.value })}
                placeholder="Pengiriman cepat dari Semarang ke seluruh Indonesia"
                className={adminInput}
              />
            </Field>
            <Field label="Tautan Pengumuman (Opsional)" htmlFor="header-announcement-link">
              <input
                id="header-announcement-link"
                type="text"
                value={header.announcementLink}
                onChange={(e) => setHeader({ announcementLink: e.target.value })}
                placeholder="/shop"
                className={adminInput}
              />
            </Field>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Menu Navigasi Header"
        description="Atur urutan, label, dan tujuan link di header desktop & mobile."
      >
        <LinkListEditor
          items={header.navLinks}
          onChange={(navLinks) => setHeader({ navLinks })}
          addLabel="Tambah menu header"
          maxItems={12}
        />
      </SectionCard>
    </div>
  );
}

export function FooterSettingsPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const footer = settings.general.footer;
  const setFooter = (patch: Partial<StorefrontSettings["general"]["footer"]>) =>
    onPatch((prev) => ({
      ...prev,
      general: { ...prev.general, footer: { ...prev.general.footer, ...patch } },
    }));

  const setSocial = (patch: Partial<StorefrontSettings["general"]["footer"]["socialLinks"]>) =>
    setFooter({ socialLinks: { ...footer.socialLinks, ...patch } });

  return (
    <div className="space-y-6">
      <SectionCard
        title="Logo & Deskripsi Footer"
        description="Identitas toko, alamat operasional, dan informasi kontak di bagian bawah situs."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipe Logo Footer" htmlFor="footer-logo-type">
            <select
              id="footer-logo-type"
              value={footer.logoType}
              onChange={(e) => setFooter({ logoType: e.target.value as "text" | "image" })}
              className={adminInput}
            >
              <option value="text">Teks Brand</option>
              <option value="image">Gambar Logo (URL)</option>
            </select>
          </Field>
          <Field label="Teks Logo Footer" htmlFor="footer-logo-text">
            <input
              id="footer-logo-text"
              type="text"
              value={footer.logoText}
              onChange={(e) => setFooter({ logoText: e.target.value })}
              className={adminInput}
            />
          </Field>
        </div>

        {footer.logoType === "image" && (
          <Field label="URL Gambar Logo Footer" htmlFor="footer-logo-url">
            <input
              id="footer-logo-url"
              type="url"
              value={footer.logoImageUrl}
              onChange={(e) => setFooter({ logoImageUrl: e.target.value })}
              placeholder="https://store.javagadget.com/wp-content/uploads/logo-footer.png"
              className={adminInput}
            />
          </Field>
        )}

        <Field label="Deskripsi Singkat" htmlFor="footer-desc">
          <textarea
            id="footer-desc"
            rows={2}
            value={footer.description}
            onChange={(e) => setFooter({ description: e.target.value })}
            className={adminTextarea}
          />
        </Field>

        <Field label="Alamat Toko" htmlFor="footer-address">
          <input
            id="footer-address"
            type="text"
            value={footer.address}
            onChange={(e) => setFooter({ address: e.target.value })}
            className={adminInput}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Email Kontak" htmlFor="footer-email">
            <input
              id="footer-email"
              type="email"
              value={footer.email}
              onChange={(e) => setFooter({ email: e.target.value })}
              placeholder="cs@javagadget.com"
              className={adminInput}
            />
          </Field>
          <Field
            label="Nomor WhatsApp"
            htmlFor="footer-wa"
            hint="Format internasional tanpa +, misal 6281234567890"
          >
            <input
              id="footer-wa"
              type="text"
              value={footer.whatsapp}
              onChange={(e) => setFooter({ whatsapp: e.target.value.replace(/\D/g, "") })}
              placeholder="6281234567890"
              className={adminInput}
            />
          </Field>
          <Field label="Teks Copyright" htmlFor="footer-copyright">
            <input
              id="footer-copyright"
              type="text"
              value={footer.copyrightText}
              onChange={(e) => setFooter({ copyrightText: e.target.value })}
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Tautan Navigasi Footer"
        description="Link penting di footer seperti katalog, syarat ketentuan, kebijakan privasi, atau halaman WordPress."
      >
        <LinkListEditor
          items={footer.links}
          onChange={(links) => setFooter({ links })}
          addLabel="Tambah link footer"
          maxItems={16}
        />
      </SectionCard>

      <SectionCard
        title="Media Sosial"
        description="Kosongkan field jika tidak ingin ditampilkan di footer."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Instagram URL" htmlFor="social-ig">
            <input
              id="social-ig"
              type="url"
              value={footer.socialLinks.instagram}
              onChange={(e) => setSocial({ instagram: e.target.value })}
              placeholder="https://instagram.com/javagadget"
              className={adminInput}
            />
          </Field>
          <Field label="TikTok URL" htmlFor="social-tt">
            <input
              id="social-tt"
              type="url"
              value={footer.socialLinks.tiktok}
              onChange={(e) => setSocial({ tiktok: e.target.value })}
              placeholder="https://tiktok.com/@javagadget"
              className={adminInput}
            />
          </Field>
          <Field label="Facebook URL" htmlFor="social-fb">
            <input
              id="social-fb"
              type="url"
              value={footer.socialLinks.facebook}
              onChange={(e) => setSocial({ facebook: e.target.value })}
              placeholder="https://facebook.com/javagadget"
              className={adminInput}
            />
          </Field>
          <Field label="YouTube URL" htmlFor="social-yt">
            <input
              id="social-yt"
              type="url"
              value={footer.socialLinks.youtube}
              onChange={(e) => setSocial({ youtube: e.target.value })}
              placeholder="https://youtube.com/@javagadget"
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>
    </div>
  );
}

export function SeoSettingsPanel({
  settings,
  onPatch,
}: {
  settings: StorefrontSettings;
  onPatch: PatchFn;
}) {
  const seo = settings.general.seo;
  const setSeo = (patch: Partial<StorefrontSettings["general"]["seo"]>) =>
    onPatch((prev) => ({
      ...prev,
      general: { ...prev.general, seo: { ...prev.general.seo, ...patch } },
    }));

  return (
    <div className="space-y-6">
      <SectionCard
        title="Meta SEO Default"
        description="Judul, deskripsi, dan gambar Open Graph bawaan untuk halaman utama storefront."
      >
        <Field label="Default Meta Title" htmlFor="seo-title">
          <input
            id="seo-title"
            type="text"
            value={seo.metaTitle}
            onChange={(e) => setSeo({ metaTitle: e.target.value })}
            className={adminInput}
          />
        </Field>
        <Field label="Default Meta Description" htmlFor="seo-desc">
          <textarea
            id="seo-desc"
            rows={3}
            value={seo.metaDescription}
            onChange={(e) => setSeo({ metaDescription: e.target.value })}
            className={adminTextarea}
          />
        </Field>
        <Field label="Default OG Image URL (Opsional)" htmlFor="seo-og">
          <input
            id="seo-og"
            type="url"
            value={seo.ogImageUrl}
            onChange={(e) => setSeo({ ogImageUrl: e.target.value })}
            placeholder="https://store.javagadget.com/wp-content/uploads/og-cover.jpg"
            className={adminInput}
          />
        </Field>
        <ToggleRow
          label="Izinkan Mesin Pencari Mengindeks Situs (index, follow)"
          description="Nonaktifkan sementara jika toko masih dalam tahap staging."
          checked={seo.robotsIndex}
          onChange={(robotsIndex) => setSeo({ robotsIndex })}
        />
      </SectionCard>

      <SectionCard
        title="Google Tag Manager & Google Analytics"
        description="Script dimuat secara asynchronous (tidak memblokir render halaman)."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Google Tag Manager (GTM Container ID)"
            htmlFor="seo-gtm"
            hint="Format: GTM-XXXXXXX (kosongkan jika tidak digunakan)"
          >
            <input
              id="seo-gtm"
              type="text"
              value={seo.gtmId}
              onChange={(e) => setSeo({ gtmId: e.target.value.trim().toUpperCase() })}
              placeholder="GTM-XXXXXXX"
              className={adminInput}
            />
          </Field>
          <Field
            label="Google Analytics 4 (Measurement ID)"
            htmlFor="seo-ga"
            hint="Format: G-XXXXXXXXXX (kosongkan jika sudah dikelola via GTM)"
          >
            <input
              id="seo-ga"
              type="text"
              value={seo.gaMeasurementId}
              onChange={(e) => setSeo({ gaMeasurementId: e.target.value.trim().toUpperCase() })}
              placeholder="G-XXXXXXXXXX"
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Webmaster Tools Verification"
        description="Masukkan kode konten meta tag verifikasi kepemilikan domain (bukan seluruh tag HTML)."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Google Search Console Verification Code"
            htmlFor="seo-gsc"
            hint='Nilai atribut content dari <meta name="google-site-verification" content="..." />'
          >
            <input
              id="seo-gsc"
              type="text"
              value={seo.googleSiteVerification}
              onChange={(e) => setSeo({ googleSiteVerification: e.target.value })}
              placeholder="google-verification-token"
              className={adminInput}
            />
          </Field>
          <Field
            label="Bing Webmaster Verification Code"
            htmlFor="seo-bing"
            hint='Nilai atribut content dari <meta name="msvalidate.01" content="..." />'
          >
            <input
              id="seo-bing"
              type="text"
              value={seo.bingSiteVerification}
              onChange={(e) => setSeo({ bingSiteVerification: e.target.value })}
              placeholder="bing-msvalidate-code"
              className={adminInput}
            />
          </Field>
        </div>
      </SectionCard>
    </div>
  );
}
