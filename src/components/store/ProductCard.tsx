import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site.config";
import type { Product } from "@/lib/types";
import { cart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useStorefrontSettings } from "@/lib/storefront-settings";
import { discountPercent, useWishlist, wishlist } from "@/lib/wishlist";

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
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

export function Price({ price, regular, onSale }: { price: number; regular?: number; onSale?: boolean }) {
  if (!price) return <span className="text-xs font-medium text-muted-foreground">Hubungi kami</span>;
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="font-display text-sm font-bold text-foreground sm:text-[15px]">{formatPrice(price)}</span>
      {onSale && regular && regular > price && (
        <span className="text-[10px] font-medium text-sale line-through sm:text-[11px]">{formatPrice(regular)}</span>
      )}
    </span>
  );
}

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const wish = useWishlist();
  const cartItems = useCart();
  const navigate = useNavigate();
  const settings = useStorefrontSettings();

  const liked = wish.some((w) => w.id === product.id);
  const inCart = cartItems.some((i) => i.productId === product.id);
  const pct = product.onSale ? discountPercent(product.price, product.regularPrice) : 0;
  const category = product.categories[0]?.name;
  const isVariable = product.type === "variable" && product.attributes.length > 0;
  const canQuickAdd = product.inStock && product.price > 0 && !isVariable;

  function onQuickCartClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!canQuickAdd) {
      void navigate({ to: "/product/$slug", params: { slug: product.slug } });
      return;
    }
    cart.add({
      key: String(product.id),
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
    toast.success(`${product.name} ditambahkan ke keranjang`);
  }

  function onWhatsAppClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const phone = (settings.general.footer.whatsapp || siteConfig.whatsapp || "").replace(/\D/g, "");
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
      ...(product.image ? [`Gambar: ${product.image}`] : []),
    ];
    const encoded = encodeURIComponent(lines.join("\n"));
    const waUrl = phone
      ? `https://wa.me/${phone}?text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-border/60 bg-card p-2.5 transition-all hover:border-foreground/25 hover:shadow-card sm:p-3"
    >
      <div className="relative aspect-square overflow-hidden rounded-[16px] bg-secondary/70">
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            width={400}
            height={400}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              !product.inStock ? "opacity-50" : ""
            }`}
          />
        )}

        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {pct > 0 && (
            <span className="rounded-lg bg-sale px-2 py-0.5 text-[10px] font-bold text-white sm:text-[11px]">
              -{pct}%
            </span>
          )}
          {!product.inStock && (
            <span className="rounded-lg bg-background/90 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
              Habis
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label={liked ? "Hapus dari wishlist" : "Tambah ke wishlist"}
          aria-pressed={liked}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            wishlist.toggle({
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
            });
          }}
          className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-card/90 text-foreground transition-colors hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-sale text-sale" : "text-foreground"}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-1 pb-0.5 pt-3">
        <h3 className="line-clamp-2 font-display text-[13px] font-bold leading-snug text-foreground sm:text-sm">
          {product.name}
        </h3>

        <Price price={product.price} regular={product.regularPrice} onSale={product.onSale} />

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="truncate text-[11px] font-medium text-muted-foreground">
            {category || (product.inStock ? "Tersedia" : "Stok habis")}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onWhatsAppClick}
              aria-label={`Tanya ketersediaan ${product.name} via WhatsApp`}
              title="Tanya ketersediaan via WhatsApp"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-success transition-colors hover:bg-success hover:text-white"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={onQuickCartClick}
              aria-label={canQuickAdd ? `Tambah ${product.name} ke keranjang` : `Pilih varian ${product.name}`}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40 ${
                inCart
                  ? "bg-accent text-accent-foreground"
                  : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {inCart ? (
                <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <ShoppingCart className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return <p className="py-16 text-center text-muted-foreground">Produk tidak ditemukan.</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
