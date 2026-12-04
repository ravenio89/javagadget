import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, Home, LayoutGrid, Minus, Plus, ShoppingBag, Trash2, User, Package, BookOpen, MessageCircle, Store, TicketPercent, Copy, ClipboardCheck, LogOut, Search } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AuthForms } from "@/components/store/AuthForms";
import { CategoryLineIcon } from "@/components/store/CategoryShowcase";
import { categoriesQuery, couponsQuery } from "@/lib/queries";
import { cart, useCart } from "@/lib/cart";
import { cartCount, cartSubtotal } from "@/lib/cart-math";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { auth, timeGreeting, useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "@/config/site.config";

type Panel = "categories" | "voucher" | "wishlist" | "cart" | "account" | null;

export function MobileNav() {
  const [open, setOpen] = useState<Panel>(null);
  const items = useCart();
  const wish = useWishlist();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const close = () => setOpen(null);
  const count = cartCount(items);

  const pillBase =
    "relative flex h-11 items-center justify-center gap-1.5 rounded-full transition-all duration-200";
  const pillStyle = (on: boolean) =>
    on
      ? "bg-accent px-4 font-semibold text-accent-foreground"
      : "w-11 text-primary-foreground/75 hover:text-primary-foreground";

  return (
    <>
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-4 bottom-3 z-50 mx-auto flex max-w-md items-center justify-between rounded-full bg-primary p-1.5 shadow-card md:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <Link
          to="/"
          aria-label="Home"
          onClick={close}
          className={`${pillBase} ${pillStyle(path === "/" && !open)}`}
        >
          <Home className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {path === "/" && !open && <span className="text-xs font-bold">Home</span>}
        </Link>
        <button
          type="button"
          className={`${pillBase} ${pillStyle(open === "categories")}`}
          aria-label="Kategori"
          onClick={() => setOpen("categories")}
        >
          <LayoutGrid className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {open === "categories" && <span className="text-xs font-bold">Kategori</span>}
        </button>
        <button
          type="button"
          className={`${pillBase} ${pillStyle(open === "cart")}`}
          aria-label="Keranjang"
          onClick={() => setOpen("cart")}
        >
          <ShoppingBag className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {open === "cart" && <span className="text-xs font-bold">Cart</span>}
          {count > 0 && open !== "cart" && <Dot n={count} />}
        </button>
        <button
          type="button"
          className={`${pillBase} ${pillStyle(open === "wishlist")}`}
          aria-label="Wishlist"
          onClick={() => setOpen("wishlist")}
        >
          <Heart className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {open === "wishlist" && <span className="text-xs font-bold">Favorit</span>}
          {wish.length > 0 && open !== "wishlist" && <Dot n={wish.length} />}
        </button>
        <button
          type="button"
          className={`${pillBase} ${pillStyle(open === "voucher")}`}
          aria-label="Voucher"
          onClick={() => setOpen("voucher")}
        >
          <TicketPercent className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {open === "voucher" && <span className="text-xs font-bold">Promo</span>}
        </button>
        <button
          type="button"
          className={`${pillBase} ${pillStyle(open === "account")}`}
          aria-label="Akun"
          onClick={() => setOpen("account")}
        >
          <User className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {open === "account" && <span className="text-xs font-bold">Akun</span>}
        </button>
      </nav>

      <Sheet open={open === "categories"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="left" className="flex w-[85vw] max-w-sm flex-col">
          <SheetHeader><SheetTitle>Kategori Produk</SheetTitle></SheetHeader>
          <CategoryList onPick={close} />
        </SheetContent>
      </Sheet>

      <Sheet open={open === "voucher"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="left" className="flex w-[85vw] max-w-sm flex-col">
          <SheetHeader><SheetTitle>Voucher Aktif</SheetTitle></SheetHeader>
          <VoucherList />
        </SheetContent>
      </Sheet>

      <Sheet open={open === "wishlist"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="left" className="flex w-[85vw] max-w-sm flex-col">
          <SheetHeader><SheetTitle>Wishlist ({wish.length})</SheetTitle></SheetHeader>
          <div className="-mx-2 flex-1 overflow-y-auto px-2">
            {!wish.length && <Empty text="Belum ada produk favorit. Ketuk ikon hati pada produk." />}
            <ul className="space-y-3">
              {wish.map((w) => (
                <li key={w.id} className="flex items-center gap-3 rounded-xl border border-border p-2">
                  <Thumb src={w.image} alt={w.name} />
                  <Link to="/product/$slug" params={{ slug: w.slug }} onClick={close} className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold">{w.name}</p>
                    <p className="text-sm font-bold">{w.price ? formatPrice(w.price) : "Hubungi kami"}</p>
                  </Link>
                  <button aria-label="Hapus" onClick={() => wishlist.remove(w.id)} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={open === "cart"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="right" className="flex w-[85vw] max-w-sm flex-col">
          <SheetHeader><SheetTitle>Keranjang ({count})</SheetTitle></SheetHeader>
          <div className="-mx-2 flex-1 overflow-y-auto px-2">
            {!items.length && <Empty text="Keranjang masih kosong." />}
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.key} className="flex gap-3 rounded-xl border border-border p-2">
                  <Thumb src={i.image} alt={i.name} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold">{i.name}</p>
                    {i.variantLabel && <p className="truncate text-xs text-muted-foreground">{i.variantLabel}</p>}
                    <p className="text-sm font-bold">{formatPrice(i.price)}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <button aria-label="Kurangi" onClick={() => cart.setQty(i.key, i.quantity - 1)} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border"><Minus className="h-3 w-3" /></button>
                      <span className="w-6 text-center text-sm font-semibold">{i.quantity}</span>
                      <button aria-label="Tambah" onClick={() => cart.setQty(i.key, i.quantity + 1)} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border"><Plus className="h-3 w-3" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {items.length > 0 && (
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-bold">{formatPrice(cartSubtotal(items))}</span></div>
              <Link to="/cart" onClick={close} className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                Checkout
              </Link>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={open === "account"} onOpenChange={(o) => !o && close()}>
        <SheetContent side="right" className="flex w-[85vw] max-w-sm flex-col">
          <SheetHeader><SheetTitle>Akun</SheetTitle></SheetHeader>
          <AccountPanel onClose={close} />
          <p className="mt-auto text-xs text-muted-foreground">{siteConfig.name} — {siteConfig.tagline}</p>
        </SheetContent>
      </Sheet>
    </>
  );
}

function CategoryList({ onPick }: { onPick: () => void }) {
  const { data, isLoading } = useQuery(categoriesQuery());
  if (isLoading) return <p className="text-sm text-muted-foreground">Memuat…</p>;
  return (
    <ul className="-mx-2 flex-1 space-y-1 overflow-y-auto px-2">
      <li>
        <Link to="/shop" onClick={onPick} className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold hover:bg-secondary">
          Semua produk
        </Link>
      </li>
      {(data ?? []).map((c) => (
        <li key={c.id}>
          <Link to="/shop" search={{ category: c.id }} onClick={onPick} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary">
            {c.image ? (
              <img src={c.image} alt="" className="h-8 w-8 shrink-0 rounded-md bg-secondary object-contain" loading="lazy" />
            ) : (
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary/60 text-foreground">
                <CategoryLineIcon name={c.name} slug={c.slug} className="h-4 w-4" />
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{c.name}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{c.count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MenuLink({ to, icon, label, onClick }: { to: "/account" | "/shop" | "/blog" | "/cart"; icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <li>
      <Link to={to} onClick={onClick} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary">
        {icon} {label}
      </Link>
    </li>
  );
}

function AccountPanel({ onClose }: { onClose: () => void }) {
  const session = useAuth();
  if (session) return <LoggedInPanel name={session.name} onClose={onClose} />;
  return (
    <div className="flex-1 overflow-y-auto">
      <AuthForms />
    </div>
  );
}

function LoggedInPanel({ name, onClose }: { name: string; onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="rounded-2xl bg-secondary/60 p-4">
        <p className="text-xs text-muted-foreground">Halo, {timeGreeting()}</p>
        <p className="font-display text-lg font-bold">{name}!</p>
      </div>
      <ul className="mt-3 space-y-1">
        <MenuLink to="/account" icon={<Package className="h-5 w-5" />} label="Orderan Saya" onClick={onClose} />
        <MenuLink to="/cart" icon={<ShoppingBag className="h-5 w-5" />} label="Keranjang Saya" onClick={onClose} />
        <MenuLink to="/shop" icon={<Store className="h-5 w-5" />} label="Daftar Belanja" onClick={onClose} />
        {siteConfig.whatsapp ? (
          <li>
            <a
              href={`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent("Halo, saya ingin konfirmasi pembayaran pesanan saya.")}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary"
            >
              <ClipboardCheck className="h-5 w-5" /> Konfirmasi Pembayaran
            </a>
          </li>
        ) : (
          <MenuLink to="/account" icon={<ClipboardCheck className="h-5 w-5" />} label="Konfirmasi Pembayaran" onClick={onClose} />
        )}
        <MenuLink to="/account" icon={<Search className="h-5 w-5" />} label="Lacak Pesanan" onClick={onClose} />
        <MenuLink to="/blog" icon={<BookOpen className="h-5 w-5" />} label="Blog & panduan" onClick={onClose} />
        {siteConfig.whatsapp && (
          <li>
            <a href={`https://wa.me/${siteConfig.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium hover:bg-secondary">
              <MessageCircle className="h-5 w-5" /> Hubungi via WhatsApp
            </a>
          </li>
        )}
      </ul>
      <button
        onClick={() => {
          auth.signOut();
          toast.success("Anda telah keluar.");
        }}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-bold text-destructive hover:bg-secondary"
      >
        <LogOut className="h-4 w-4" /> Keluar
      </button>
    </div>
  );
}

function Dot({ n }: { n: number }) {
  return (
    <span className="absolute left-1/2 top-1 ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
      {n}
    </span>
  );
}

function Thumb({ src, alt }: { src: string | null; alt: string }) {
  return (
    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
      {src && <img src={src} alt={alt} className="h-full w-full object-contain p-1" loading="lazy" />}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-muted-foreground">{text}</p>;
}

function VoucherList() {
  const { data, isLoading, isError } = useQuery(couponsQuery());
  if (isLoading) return <p className="text-sm text-muted-foreground">Memuat…</p>;
  if (isError) return <Empty text="Voucher gagal dimuat." />;
  if (!data?.length) return <Empty text="Belum ada voucher aktif saat ini." />;
  const copy = (code: string) => {
    navigator.clipboard?.writeText(code);
    toast.success(`Kode ${code.toUpperCase()} disalin`);
  };
  return (
    <ul className="-mx-2 flex-1 space-y-3 overflow-y-auto px-2">
      {data.map((c) => (
        <li key={c.code} className="rounded-xl border border-dashed border-primary/50 bg-secondary/40 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-lg font-bold text-primary">
                {c.type === "percent" ? `Diskon ${c.amount}%` : `Potongan ${formatPrice(c.amount)}`}
              </p>
              {c.freeShipping && <p className="text-xs font-semibold">+ Gratis ongkir</p>}
              {c.description && <p className="mt-1 text-xs text-muted-foreground">{c.description}</p>}
              <p className="mt-1 text-xs text-muted-foreground">
                {c.minSpend > 0 && `Min. belanja ${formatPrice(c.minSpend)}`}
                {c.minSpend > 0 && c.expires && " · "}
                {c.expires && `s/d ${new Date(c.expires).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`}
              </p>
            </div>
          </div>
          <button onClick={() => copy(c.code)} className="mt-2 flex w-full items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-sm font-bold tracking-wider">
            {c.code.toUpperCase()} <Copy className="h-4 w-4 text-muted-foreground" />
          </button>
        </li>
      ))}
    </ul>
  );
}
