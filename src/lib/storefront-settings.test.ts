import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveCategoryVisual } from "@/components/store/CategoryShowcase";
import { carouselToProductQuery } from "@/components/store/ProductCarousel";
import { mapCategory } from "./store.server";
import { verifyAdminToken } from "./admin.functions";
import {
  buildGoogleFontsHref,
  buildThemeStyleCss,
  getDefaultStorefrontSettings,
  storefrontSettingsSchema,
} from "./storefront-settings.schema";
import {
  clearStorefrontSettingsCache,
  readStorefrontSettings,
  resetStorefrontSettingsOnDisk,
  writeStorefrontSettings,
} from "./storefront-settings.server";

describe("storefront-settings schema and CSS generator", () => {
  it("produces valid defaults with General, Appearance, and Hero Slider settings", () => {
    const defaults = getDefaultStorefrontSettings();
    expect(defaults.general.header.logoText).toBe("JavaGadget");
    expect(defaults.general.header.navLinks.length).toBeGreaterThan(0);
    expect(defaults.general.footer.links.length).toBeGreaterThan(0);
    expect(defaults.appearance.general.colors.primary).toBe("#0d0e0c");
    expect(defaults.appearance.productSingle.addToCartLabel).toBe("Tambah ke keranjang");
    expect(defaults.appearance.checkout.showShippingCalculator).toBe(true);
    expect(defaults.appearance.payment.mode).toBe("woocommerce_redirect");
    expect(defaults.appearance.success.pageTitle).toBe("Pesanan Berhasil Dibuat");
    expect(defaults.heroSlider.slides.length).toBe(1);
  });

  it("validates GTM and Google Analytics IDs strictly", () => {
    const base = getDefaultStorefrontSettings();
    expect(
      storefrontSettingsSchema.safeParse({
        ...base,
        general: {
          ...base.general,
          seo: { ...base.general.seo, gtmId: "GTM-ABC123", gaMeasurementId: "G-XYZ98765" },
        },
      }).success,
    ).toBe(true);

    expect(
      storefrontSettingsSchema.safeParse({
        ...base,
        general: {
          ...base.general,
          seo: { ...base.general.seo, gtmId: "<script>alert(1)</script>" },
        },
      }).success,
    ).toBe(false);
  });

  it("generates CSS variables and Google Fonts URL from appearance settings", () => {
    const settings = getDefaultStorefrontSettings();
    settings.appearance.general.colors.primary = "#0f2942";
    settings.appearance.general.typography.displayFont = "Outfit";
    settings.appearance.general.typography.bodyFont = "DM Sans";
    settings.appearance.general.buttons.shape = "square";

    const css = buildThemeStyleCss(settings);
    expect(css).toContain("--primary: #0f2942;");
    expect(css).toContain('--font-display: "Outfit"');
    expect(css).toContain("--btn-radius: 0.1875rem;");

    const fontsHref = buildGoogleFontsHref(settings);
    expect(fontsHref).toContain("family=Outfit");
    expect(fontsHref).toContain("family=DM%20Sans");
  });
});

describe("storefront-settings disk persistence", () => {
  const originalEnv = { ...process.env };
  let tempDir = "";

  afterEach(async () => {
    process.env = { ...originalEnv };
    clearStorefrontSettingsCache();
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true });
      tempDir = "";
    }
  });

  it("writes, reads back, and resets settings atomically on disk", async () => {
    tempDir = await mkdtemp(join(tmpdir(), "jg-settings-"));
    process.env["STOREFRONT_SETTINGS_PATH"] = join(tempDir, "storefront-settings.json");
    clearStorefrontSettingsCache();

    const initial = await readStorefrontSettings();
    expect(initial.general.seo.gtmId).toBe("");

    const updated = {
      ...initial,
      general: {
        ...initial.general,
        seo: { ...initial.general.seo, gtmId: "GTM-TEST99" },
      },
    };
    const saved = await writeStorefrontSettings(updated, "admin@javagadget.com");
    expect(saved.general.seo.gtmId).toBe("GTM-TEST99");
    expect(saved.updatedBy).toBe("admin@javagadget.com");

    clearStorefrontSettingsCache();
    const reloaded = await readStorefrontSettings();
    expect(reloaded.general.seo.gtmId).toBe("GTM-TEST99");

    const reset = await resetStorefrontSettingsOnDisk("admin@javagadget.com");
    expect(reset.general.seo.gtmId).toBe("");
  });
});

describe("admin role enforcement (verifyAdminToken)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("allows WordPress users with role administrator", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            id: 1,
            name: "Admin Utama",
            email: "admin@javagadget.com",
            roles: ["administrator"],
            capabilities: { manage_options: true },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    const res = await verifyAdminToken("valid-admin-jwt-token-12345");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.user.roles).toContain("administrator");
    }
  });

  it("rejects non-admin users (customer/subscriber) with forbidden", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            id: 42,
            name: "Customer Biasa",
            email: "buyer@example.com",
            roles: ["customer"],
            capabilities: { read: true },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    const res = await verifyAdminToken("valid-customer-jwt-token-67890");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.reason).toBe("forbidden");
    }
  });

  it("rejects invalid/expired JWT token with unauthorized", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ code: "jwt_auth_invalid_token" }), {
          status: 403,
          headers: { "content-type": "application/json" },
        }),
      ),
    );

    const res = await verifyAdminToken("expired-jwt-token-00000");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.reason).toBe("unauthorized");
    }
  });
});

describe("carousels config and category visual resolver", () => {
  it("provides default Latest, Trending, and Best Seller carousel configs and query mapping", () => {
    const defaults = getDefaultStorefrontSettings();
    expect(defaults.carousels.latest.orderby).toBe("date");
    expect(defaults.carousels.trending.orderby).toBe("rating");
    expect(defaults.carousels.bestSeller.orderby).toBe("popularity");

    const q = carouselToProductQuery({
      ...defaults.carousels.trending,
      categoryId: 48,
      onSaleOnly: true,
      itemCount: 12,
    });
    expect(q).toEqual({
      page: 1,
      perPage: 12,
      category: 48,
      featured: undefined,
      onSale: true,
      orderby: "rating",
      order: "desc",
    });
  });

  it("maps real store.javagadget.com categories to distinct minimalist visual themes and decodes HTML entities", () => {
    const decoded = mapCategory({
      id: 48,
      name: "Hardware &amp; Peripheral",
      slug: "hardware-peripheral",
      count: 685,
      image: null,
    });
    expect(decoded.name).toBe("Hardware & Peripheral");

    expect(resolveCategoryVisual("Hardware & Peripheral", "hardware-peripheral").key).toBe("hardware");
    expect(resolveCategoryVisual("Networking", "networking").key).toBe("networking");
    expect(resolveCategoryVisual("Mouse & Keyboard", "mouse-keyboard").key).toBe("input");
    expect(resolveCategoryVisual("Memory & Storage", "memory-storage").key).toBe("storage");
    expect(resolveCategoryVisual("Headphone", "headphone").key).toBe("headphone");
    expect(resolveCategoryVisual("Gaming Gear", "gaming-gear").key).toBe("gaming");
    expect(resolveCategoryVisual("Smartwatch", "smartwatch").key).toBe("smartwatch");
    expect(resolveCategoryVisual("Printer", "printer").key).toBe("printer");
  });
});
