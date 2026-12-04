import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { cart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { discountPercent, useWishlist, wishlist } from "@/lib/wishlist";

export function Price({ price, regular, onSale }: { price: number; regular?: number; onSale?: boolean }) {
  if (!price) return <span className="text-xs font-medium text-muted-foreground">Hubungi kami</span>;
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="font-display text-sm font-bold text-foreground sm:text-[15px]">{formatPrice(price)}</span>
      {onSale && regular && regular > price && (
        <span className="text-[11px] text-muted-foreground line-through">{formatPrice(regular)}</span>
      )}
    </span>
  );
}

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const wish = useWishlist();
  const cartItems = useCart();
  const navigate = useNavigate();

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
            className={`h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105 sm:p-4 ${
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
