import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchBiteshipRates, getOriginPostalCode, mapBiteshipPricing } from "./biteship.server";
import { getStoreBaseUrl, hasWooCredentials, rawStoreFetch } from "./gateway.server";
import { isLowResImageUrl, pickBestProductImages, upgradeWpImageUrl } from "./image-quality";
import {
  isCouponActive,
  mapCategory,
  mapPost,
  mapProduct,
  mapStoreApiProduct,
  mapStoreApiVariation,
} from "./store.server";

describe("gateway.server config", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("defaults store base URL to https://store.javagadget.com", () => {
    delete process.env["WP_SITE_URL"];
    delete process.env["WOOCOMMERCE_URL"];
    expect(getStoreBaseUrl()).toBe("https://store.javagadget.com");
  });

  it("strips trailing slashes from WP_SITE_URL", () => {
    process.env["WP_SITE_URL"] = "https://store.javagadget.com///";
    expect(getStoreBaseUrl()).toBe("https://store.javagadget.com");
  });

  it("detects WooCommerce credentials only when both key and secret exist", () => {
    delete process.env["WC_CONSUMER_KEY"];
    delete process.env["WC_CONSUMER_SECRET"];
    delete process.env["WOOCOMMERCE_CONSUMER_KEY"];
    delete process.env["WOOCOMMERCE_CONSUMER_SECRET"];
    expect(hasWooCredentials()).toBe(false);

    process.env["WC_CONSUMER_KEY"] = "ck_test";
    expect(hasWooCredentials()).toBe(false);

    process.env["WC_CONSUMER_SECRET"] = "cs_test";
    expect(hasWooCredentials()).toBe(true);
  });

  it("forwards custom Authorization Bearer header to WordPress JWT endpoints", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ code: "jwt_auth_valid_token" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", mockFetch);
    try {
      const res = await rawStoreFetch("wordpress", "/wp-json/jwt-auth/v1/token/validate", {
        method: "POST",
        headers: { Authorization: "Bearer test-jwt-token" },
      });
      expect(res.ok).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        "https://store.javagadget.com/wp-json/jwt-auth/v1/token/validate",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({ Authorization: "Bearer test-jwt-token" }),
        }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("store.server mappers", () => {
  it("maps WooCommerce v3 product", () => {
    const product = mapProduct({
      id: 101,
      name: "iPhone 16 Pro",
      slug: "iphone-16-pro",
      price: "19999000",
      regular_price: "21999000",
      on_sale: true,
      stock_status: "instock",
      images: [{ src: "https://store.javagadget.com/wp-content/uploads/iphone.jpg" }],
      short_description: "<p>Flagship</p>",
      description: "<p>Full specs</p>",
      categories: [{ id: 10, name: "Smartphone", slug: "smartphone" }],
      type: "simple",
      attributes: [],
      variations: [],
    });

    expect(product.id).toBe(101);
    expect(product.price).toBe(19999000);
    expect(product.regularPrice).toBe(21999000);
    expect(product.onSale).toBe(true);
    expect(product.inStock).toBe(true);
    expect(product.image).toBe("https://store.javagadget.com/wp-content/uploads/iphone.jpg");
  });

  it("maps WooCommerce Store API v1 product with IDR minor unit 0", () => {
    const product = mapStoreApiProduct({
      id: 202,
      name: "MacBook Air M3",
      slug: "macbook-air-m3",
      type: "variable",
      on_sale: true,
      is_in_stock: true,
      prices: {
        price: "17500000",
        regular_price: "18999000",
        currency_minor_unit: 0,
      },
      images: [{ src: "https://store.javagadget.com/wp-content/uploads/mba.jpg" }],
      categories: [{ id: 12, name: "Laptop", slug: "laptop" }],
      attributes: [
        {
          name: "Storage",
          has_variations: true,
          terms: [{ name: "256GB" }, { name: "512GB" }],
        },
      ],
      variations: [{ id: 301 }, { id: 302 }],
    });

    expect(product.price).toBe(17500000);
    expect(product.regularPrice).toBe(18999000);
    expect(product.attributes).toEqual([{ name: "Storage", options: ["256GB", "512GB"] }]);
    expect(product.variations).toEqual([301, 302]);
  });

  it("maps WooCommerce Store API v1 product with minor unit 2", () => {
    const product = mapStoreApiProduct({
      id: 203,
      name: "USB-C Cable",
      slug: "usb-c-cable",
      type: "simple",
      on_sale: false,
      is_in_stock: false,
      prices: {
        price: "15000000",
        regular_price: "15000000",
        currency_minor_unit: 2,
      },
      images: [],
      categories: [],
    });

    expect(product.price).toBe(150000);
    expect(product.inStock).toBe(false);
    expect(product.image).toBeNull();
  });

  it("maps Store API v1 variation with fallback attributes", () => {
    const variation = mapStoreApiVariation(
      {
        id: 301,
        is_in_stock: true,
        prices: { price: "17500000", currency_minor_unit: 0 },
        images: [{ src: "https://store.javagadget.com/wp-content/uploads/mba-256.jpg" }],
      },
      [{ name: "Storage", value: "256GB" }],
    );

    expect(variation).toEqual({
      id: 301,
      price: 17500000,
      inStock: true,
      image: "https://store.javagadget.com/wp-content/uploads/mba-256.jpg",
      attributes: [{ name: "Storage", option: "256GB" }],
    });
  });

  it("maps WordPress post and category cleanly", () => {
    const cat = mapCategory({ id: 5, name: ": Aksesoris", slug: "aksesoris", count: 7, image: null });
    expect(cat.name).toBe("Aksesoris");

    const post = mapPost({
      id: 1,
      slug: "hello-world",
      title: { rendered: "Hello world!" },
      excerpt: { rendered: "<p>Excerpt</p>" },
      content: { rendered: "<p>Body</p>" },
      date: "2026-11-20T02:34:14",
      _embedded: { "wp:featuredmedia": [{ source_url: "https://store.javagadget.com/img.jpg" }] },
    });
    expect(post.image).toBe("https://store.javagadget.com/img.jpg");
  });

  it("evaluates coupon expiry and usage limit", () => {
    const now = Date.parse("2026-11-24T00:00:00Z");
    expect(isCouponActive({ status: "publish", date_expires_gmt: "2026-12-01T00:00:00" }, now)).toBe(true);
    expect(isCouponActive({ status: "publish", date_expires_gmt: "2026-11-01T00:00:00" }, now)).toBe(false);
    expect(isCouponActive({ status: "publish", usage_limit: 10, usage_count: 10 }, now)).toBe(false);
  });
});

describe("biteship.server shipping integration", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  it("uses Semarang store origin postal code 50614 by default", () => {
    delete process.env["BITESHIP_ORIGIN_POSTAL_CODE"];
    expect(getOriginPostalCode()).toBe(50614);
  });

  it("maps and sorts Biteship pricing payload by lowest cost", () => {
    const methods = mapBiteshipPricing([
      {
        courier_code: "jne",
        courier_name: "JNE",
        courier_service_code: "yes",
        courier_service_name: "YES",
        duration: "1 - 2 hari",
        price: 32000,
      },
      {
        courier_code: "sicepat",
        courier_name: "SiCepat",
        courier_service_code: "reg",
        courier_service_name: "REG",
        duration: "2 - 3 hari",
        price: 18000,
      },
    ]);

    expect(methods).toEqual([
      { id: "biteship:sicepat:reg", title: "SiCepat REG (2 - 3 hari)", cost: 18000 },
      { id: "biteship:jne:yes", title: "JNE YES (1 - 2 hari)", cost: 32000 },
    ]);
  });

  it("posts origin_postal_code 50614 and destination_postal_code to Biteship rates endpoint", async () => {
    process.env["BITESHIP_API_KEY"] = "biteship_live.test_token";
    delete process.env["BITESHIP_ORIGIN_POSTAL_CODE"];

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          pricing: [
            {
              courier_code: "jne",
              courier_name: "JNE",
              courier_service_code: "reg",
              courier_service_name: "Reguler",
              duration: "1 - 2 hari",
              price: 19000,
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", mockFetch);

    const res = await fetchBiteshipRates({
      destinationPostalCode: "12190",
      items: [{ name: "Projector ACER", price: 5200000, quantity: 1 }],
    });

    expect(res.ok).toBe(true);
    expect(res.methods).toEqual([
      { id: "biteship:jne:reg", title: "JNE Reguler (1 - 2 hari)", cost: 19000 },
    ]);

    const [calledUrl, calledInit] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe("https://api.biteship.com/v1/rates/couriers");
    const parsedBody = JSON.parse(String(calledInit.body));
    expect(parsedBody.origin_postal_code).toBe(50614);
    expect(parsedBody.destination_postal_code).toBe(12190);
  });

  it("calculates numeric shipping rates by destination zone when Biteship wallet balance is empty (HTTP 402)", async () => {
    process.env["BITESHIP_API_KEY"] = "biteship_live.test_token";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            code: 40200000,
            error: "Rates API requests are charged IDR 5 each. Top up your balance to keep going.",
          }),
          { status: 402, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    const res = await fetchBiteshipRates({
      destinationPostalCode: "12190",
      items: [{ name: "Projector ACER", price: 5200000, quantity: 2 }],
    });

    expect(res.ok).toBe(true);
    expect(res.weightKg).toBe(2);
    expect(res.zoneLabel).toBe("Jabodetabek, Jawa Barat & Banten");
    expect(res.methods.length).toBeGreaterThan(0);
    expect(res.methods[0]?.cost).toBe(34000); // Rp 17.000/kg * 2 kg (SiCepat HALU)
  });
});

describe("image-quality helpers", () => {
  it("detects 200x200 imported thumbnails and promotes higher-resolution gallery images", () => {
    const tiny =
      "https://store.javagadget.com/wp-content/uploads/2026/11/abc.jpgtplv-aphluv4xwc-resize-jpeg_200_0.webp";
    const hd = "https://store.javagadget.com/wp-content/uploads/2026/11/D-LINK-DWR-932C-4G-1.jpeg";
    expect(isLowResImageUrl(tiny)).toBe(true);
    expect(isLowResImageUrl(hd)).toBe(false);
    expect(pickBestProductImages([tiny, hd])).toEqual([hd, tiny]);
  });

  it("strips standard WordPress small resize suffixes without breaking literal filenames", () => {
    expect(
      upgradeWpImageUrl("https://store.javagadget.com/wp-content/uploads/2026/11/router-300x300.jpg"),
    ).toBe("https://store.javagadget.com/wp-content/uploads/2026/11/router.jpg");
    expect(
      upgradeWpImageUrl(
        "https://store.javagadget.com/wp-content/uploads/2026/11/abc.jpgtplv-aphluv4xwc-resize-jpeg_200_0.webp",
      ),
    ).toBe(
      "https://store.javagadget.com/wp-content/uploads/2026/11/abc.jpgtplv-aphluv4xwc-resize-jpeg_200_0.webp",
    );
  });
});
