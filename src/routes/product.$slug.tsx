import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site.config";
import { productQuery, productsQuery } from "@/lib/queries";
import { cart } from "@/lib/cart";
import { stripHtml } from "@/lib/format";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { useStorefrontSettings } from "@/lib/storefront-settings";
import { Price, ProductCard } from "@/components/store/ProductCard";
import { SmartProductImage } from "@/components/store/SmartProductImage";
import { StatusBlock } from "@/components/store/PostCard";

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context: { queryClient }, params }) => {
    const data = await queryClient.ensureQueryData(productQuery(params.slug));
    const primaryCategoryId = data?.product.categories[0]?.id;
    await queryClient
      .ensureQueryData(
        productsQuery({
          page: 1,
          perPage: 6,
          category: primaryCategoryId,
          orderby: "popularity",
          order: "desc",
        }),
      )
      .catch(() => undefined);
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: `Produk | ${siteConfig.name}` }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const desc = stripHtml(p.shortDescription || p.description).slice(0, 155);
    return {
      meta: [
        { title: `${p.name} | ${siteConfig.name}` },
        { name: "description", content: desc },
        { property: "og:title", content: p.name },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        ...(p.image ? [{ property: "og:image", content: p.image }, { name: "twitter:image", content: p.image }] : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            image: p.images,
            description: desc,
            offers: {
              "@type": "Offer",
              price: p.price,
              priceCurrency: siteConfig.currency,
              availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            },
          }),
        },
      ],
    };
  },
  component: ProductPage,
  notFoundComponent: () => (
    <StatusBlock title="Produk tidak ditemukan">
      <Link to="/shop" className="underline">
        Kembali ke katalog
      </Link>
    </StatusBlock>
  ),
  errorComponent: () => <StatusBlock title="Produk tidak dapat dimuat">Silakan coba lagi.</StatusBlock>,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const {
    data: { product, variations },
  } = useSuspenseQuery(productQuery(slug));
  const settings = useStorefrontSettings();
  const ps = settings.appearance.productSingle;
  const whatsapp = (settings.general.footer.whatsapp || siteConfig.whatsapp || "").replace(/\D/g, "");
  const wish = useWishlist();
  const liked = wish.some((w) => w.id === product.id);

  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState<Record<string, string>>({});

  useEffect(() => {
    setImgIdx(0);
    setQty(1);
    setPicked({});
  }, [product.id]);

  const primaryCategoryId = product.categories[0]?.id;
  const { data: sameCategoryData, isLoading: loadingRelated } = useQuery(
    productsQuery({
      page: 1,
      perPage: 6,
      category: primaryCategoryId,
      orderby: "popularity",
      order: "desc",
    }),
  );

  const sameCategoryItems = useMemo(
    () => (sameCategoryData?.items ?? []).filter((item) => item.id !== product.id),
    [sameCategoryData, product.id],
  );

  const needsFallbackRelated = Boolean(primaryCategoryId) && !loadingRelated && sameCategoryItems.length < 4;
  const { data: fallbackRelatedData } = useQuery({
    ...productsQuery({
      page: 1,
      perPage: 6,
      orderby: "popularity",
      order: "desc",
    }),
    enabled: needsFallbackRelated,
  });

  const relatedProducts = useMemo(() => {
    const seen = new Set<number>([product.id]);
    const list = [];
    for (const item of sameCategoryItems) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      list.push(item);
      if (list.length >= 4) return list;
    }
    for (const item of fallbackRelatedData?.items ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      list.push(item);
      if (list.length >= 4) return list;
    }
    return list;
  }, [product.id, sameCategoryItems, fallbackRelatedData]);

  const variation = useMemo(() => {
    if (!product.attributes.length) return null;
    if (product.attributes.some((a) => !picked[a.name])) return null;
    return variations.find((v) => v.attributes.every((a) => !a.option || picked[a.name] === a.option)) ?? null;
  }, [picked, product.attributes, variations]);

  const needsVariant = product.type === "variable" && product.attributes.length > 0;
  const price = variation?.price ?? product.price;
  const inStock = variation ? variation.inStock : product.inStock;
  const images = variation?.image ? [variation.image, ...product.images] : product.images;
  const canBuy = inStock && price > 0 && (!needsVariant || !!variation);

  function add() {
    cart.add({
      key: variation ? `${product.id}:${variation.id}` : String(product.id),
      productId: product.id,
      variationId: variation?.id,
      name: product.name,
      slug: product.slug,
      price,
      image: images[0] ?? null,
      quantity: qty,
      variantLabel: variation ? Object.values(picked).join(" / ") : undefined,
    });
    toast.success("Ditambahkan ke keranjang", {
      action: { label: "Lihat", onClick: () => (window.location.href = "/cart") },
    });
  }

  function openWhatsAppInquiry() {
    const origin =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : siteConfig.siteUrl;
    const productUrl = `${origin}/product/${product.slug}`;
    const storeName = settings.general.header.logoText || siteConfig.name;
    const lines = [
      `Halo ${storeName}, saya ingin menanyakan ketersediaan produk berikut:`,
      "",
      `Judul: ${product.name}`,
      `URL Produk: ${productUrl}`,
      ...(images[0] ? [`Gambar: ${images[0]}`] : []),
    ];
    const encoded = encodeURIComponent(lines.join("\n"));
    const waUrl = whatsapp
      ? `https://wa.me/${whatsapp}?text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  const isSideGallery = ps.galleryLayout === "side" && images.length > 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        <div className={isSideGallery ? "flex flex-col-reverse gap-3 md:flex-row" : ""}>
        {images.length > 1 && isSideGallery && (
          <div className="flex gap-2 overflow-x-auto md:flex-col md:overflow-y-auto">
            {images.slice(0, 8).map((src, i) => (
              <button
                key={src + i}
                type="button"
                aria-label={`Lihat gambar ${i + 1}`}
                onClick={() => setImgIdx(i)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-card ${
                  i === imgIdx ? "border-foreground" : "border-border"
                }`}
              >
                <img src={src} alt="" width={64} height={64} loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="flex-1">
          <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-white">
            {images[imgIdx] && (
              <SmartProductImage
                src={images[imgIdx]}
                alt={product.name}
                width={800}
                height={800}
                priority
                highResFit="contain"
                lowResMaxPx={260}
              />
            )}
          </div>
          {images.length > 1 && !isSideGallery && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.slice(0, 8).map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  aria-label={`Lihat gambar ${i + 1}`}
                  onClick={() => setImgIdx(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-card ${
                    i === imgIdx ? "border-foreground" : "border-border"
                  }`}
                >
                  <img src={src} alt="" width={64} height={64} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-3 sm:px-5 md:px-2">
        {ps.showCategories && (
          <div className="flex flex-wrap gap-2 text-xs">
            {product.categories.map((c) => (
              <Link
                key={c.id}
                to="/shop"
                search={{ category: c.id }}
                className="rounded-full bg-secondary px-3 py-1 font-medium"
              >
                {c.name.replace(/^[:\s]+/, "")}
              </Link>
            ))}
          </div>
        )}

        <h1 className="mt-3 text-2xl font-bold leading-tight md:text-3xl">{product.name}</h1>
        <div className="mt-4 text-2xl">
          <Price price={price} regular={product.regularPrice} onSale={product.onSale} />
        </div>
        {ps.showStockStatus && (
          <p className={`mt-2 text-sm font-medium ${inStock ? "text-success" : "text-destructive"}`}>
            {inStock ? "Tersedia" : ps.outOfStockLabel}
          </p>
        )}

        {product.attributes.map((a) => (
          <div key={a.name} className="mt-6">
            <p className="mb-2 text-sm font-semibold">{a.name}</p>
            <div className="flex flex-wrap gap-2">
              {a.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setPicked((p) => ({ ...p, [a.name]: o }))}
                  className={`rounded-full border px-4 py-1.5 text-sm ${
                    picked[a.name] === o ? "border-foreground bg-primary text-primary-foreground" : "border-border bg-card"
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex h-12 items-center rounded-full border border-border bg-card">
            <button
              type="button"
              className="h-full px-4"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Kurangi"
            >
              −
            </button>
            <span className="w-6 text-center text-sm font-semibold">{qty}</span>
            <button
              type="button"
              className="h-full px-4"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              aria-label="Tambah"
            >
              +
            </button>
          </div>
          <button
            type="button"
            disabled={!canBuy}
            onClick={add}
            className="btn-store flex-1 bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {!inStock ? ps.outOfStockLabel : needsVariant && !variation ? "Pilih varian" : ps.addToCartLabel}
          </button>
          {ps.showWishlistButton && (
            <button
              type="button"
              aria-label={liked ? "Hapus dari wishlist" : "Tambah ke wishlist"}
              aria-pressed={liked}
              onClick={() =>
                wishlist.toggle({
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  price,
                  image: images[0] ?? null,
                })
              }
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-card hover:border-foreground"
            >
              <Heart className={`h-5 w-5 ${liked ? "fill-sale text-sale" : "text-foreground"}`} aria-hidden="true" />
            </button>
          )}
          {ps.showWhatsAppOrderButton && (
            <button
              type="button"
              onClick={openWhatsAppInquiry}
              aria-label={ps.whatsAppButtonLabel || `Tanya ketersediaan ${product.name} via WhatsApp`}
              title={ps.whatsAppButtonLabel || "Tanya ketersediaan via WhatsApp"}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-opacity hover:opacity-90"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </button>
          )}
        </div>

        {ps.showShortDescription && product.shortDescription && (
          <div
            className="prose-wp mt-8 text-sm text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: product.shortDescription }}
          />
        )}
        {ps.showFullDescription && product.description && (
          <div className="mt-8 border-t border-border pt-8">
            <h2 className="mb-4 text-lg font-bold">Deskripsi</h2>
            <div className="prose-wp text-sm" dangerouslySetInnerHTML={{ __html: product.description }} />
          </div>
        )}
      </div>
      </div>

      {(loadingRelated || relatedProducts.length > 0) && (
        <section aria-label="Produk serupa" className="mt-14 border-t border-border pt-10">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-foreground sm:text-xl md:text-2xl">Produk Serupa</h2>
            <Link
              to="/shop"
              search={primaryCategoryId ? { category: primaryCategoryId } : {}}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground sm:text-sm"
            >
              Lihat semua
            </Link>
          </div>

          {loadingRelated && relatedProducts.length === 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-[22px] border border-border bg-secondary/50" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
