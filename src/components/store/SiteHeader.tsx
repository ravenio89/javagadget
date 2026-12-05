import { useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ClipboardList, Mail, MapPin, MessageCircle, Search, ShoppingBag, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { cartCount } from "@/lib/cart-math";
import { useFastOrders } from "@/lib/fast-orders";
import { useStorefrontSettings } from "@/lib/storefront-settings";
import type { NavLinkItem } from "@/lib/storefront-settings.schema";
import {
  MinimalFilterIcon,
  ProductFilterSheet,
  type ActiveFilterValues,
} from "@/components/store/ProductFilterSheet";
import { OrderListsSheet } from "@/components/store/OrderListsSheet";

function NavItem({
  item,
  className,
  activeClassName = "text-foreground font-semibold",
}: {
  item: NavLinkItem;
  className: string;
  activeClassName?: string;
}) {
  const isExternal = item.newTab || /^https?:\/\//i.test(item.href);
  if (isExternal) {
    return (
      <a
        href={item.href}
        target={item.newTab ? "_blank" : undefined}
        rel={item.newTab ? "noreferrer" : undefined}
        className={className}
      >
        {item.label}
      </a>
    );
  }
  return (
    <Link to={item.href as "/shop"} className={className} activeProps={{ className: activeClassName }}>
      {item.label}
    </Link>
  );
}

export function SiteHeader() {
  const items = useCart();
  const session = useAuth();
  const navigate = useNavigate();
  const settings = useStorefrontSettings();
  const header = settings.general.header;
  const count = cartCount(items);
  const fastOrderList = useFastOrders();
  const [filterOpen, setFilterOpen] = useState(false);
  const [orderListsOpen, setOrderListsOpen] = useState(false);

  const currentSearch = useRouterState({
    select: (s) => (s.location.search ?? {}) as ActiveFilterValues,
  });
  const hasActiveFilter = Boolean(
    currentSearch.minPrice ||
      currentSearch.maxPrice ||
      (currentSearch.sort && currentSearch.sort !== "new"),
  );

  function onSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    void navigate({ to: "/shop", search: { q: q || undefined } });
  }

  return (
    <header
      className={`${header.sticky ? "sticky top-0" : "relative"} pointer-events-none z-40 px-3 pt-2.5 sm:px-4 sm:pt-3`}
    >
      <div className="pointer-events-auto mx-auto max-w-7xl overflow-hidden rounded-[24px] border border-white/12 bg-primary/88 text-primary-foreground shadow-[0_14px_34px_-14px_rgba(13,14,12,0.58)] ring-1 ring-inset ring-white/[0.07] backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-primary/74 sm:rounded-[28px]">
        {header.announcementEnabled && header.announcementText && (
          <div className="border-b border-white/10 bg-white/[0.06] px-4 py-1.5 text-center text-xs font-medium text-primary-foreground/90">
            {header.announcementLink ? (
              /^https?:\/\//i.test(header.announcementLink) ? (
                <a
                  href={header.announcementLink}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-accent"
                >
                  {header.announcementText}
                </a>
              ) : (
                <Link
                  to={header.announcementLink as "/shop"}
                  className="underline underline-offset-2 hover:text-accent"
                >
                  {header.announcementText}
                </Link>
              )
            ) : (
              <span>{header.announcementText}</span>
            )}
          </div>
        )}

        <div className="px-3.5 sm:px-5">
          {/* Top Row: Brand, Desktop Nav, Search, Order Lists, Account & Cart */}
          <div className="flex h-14 items-center gap-3 md:h-16 md:gap-6">
            <Link
              to="/"
              className="flex shrink-0 items-center font-display text-lg font-bold tracking-tight text-primary-foreground focus-visible:outline-accent sm:text-xl"
            >
              {header.logoType === "image" && header.logoImageUrl ? (
                <img
                  src={header.logoImageUrl}
                  alt={header.logoText}
                  height={header.logoHeightPx}
                  style={{ height: `${header.logoHeightPx}px`, width: "auto" }}
                  className="object-contain"
                />
              ) : (
                <>
                  <span>{header.logoText}</span>
                  {header.showAccentDot && (
                    <span className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
                  )}
                </>
              )}
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.07] p-1 text-sm font-medium lg:flex"
            >
              {header.navLinks.map((n) => (
                <NavItem
                  key={n.id}
                  item={n}
                  className="rounded-full px-3.5 py-1.5 text-primary-foreground/75 transition-colors hover:bg-white/12 hover:text-primary-foreground focus-visible:outline-accent"
                  activeClassName="bg-white/16 text-primary-foreground font-semibold"
                />
              ))}
            </nav>

            {header.showSearchLink && (
              <form
                onSubmit={onSearchSubmit}
                className="hidden flex-1 items-center gap-2 md:flex lg:ml-auto lg:max-w-md"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-foreground/60"
                    aria-hidden="true"
                  />
                  <input
                    name="q"
                    type="search"
                    placeholder="Cari produk, kategori, merek..."
                    aria-label="Cari produk"
                    className="h-10 w-full rounded-xl border border-white/12 bg-white/[0.09] pl-10 pr-4 text-sm text-primary-foreground placeholder:text-primary-foreground/55 outline-none transition-colors focus:border-accent/60 focus:bg-white/[0.14] focus:ring-2 focus:ring-accent/25"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFilterOpen(true)}
                  aria-label="Filter dan urutkan produk"
                  className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.09] text-primary-foreground transition-colors hover:bg-white/[0.16] focus-visible:outline-accent"
                >
                  <MinimalFilterIcon className="h-4 w-4" />
                  {hasActiveFilter && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  )}
                </button>
              </form>
            )}

            <div className="ml-auto flex items-center gap-2 md:ml-0">
              <button
                type="button"
                onClick={() => setOrderListsOpen(true)}
                aria-label="Order Lists"
                title="Order Lists (Fast Order, Pembayaran & Support)"
                className="relative inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.09] px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-white/[0.16] focus-visible:outline-accent"
              >
                <ClipboardList className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span className="hidden sm:inline">Order Lists</span>
                {fastOrderList.length > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">
                    {fastOrderList.length}
                  </span>
                )}
              </button>

              {header.showAccountButton && (
                <Link
                  to="/account"
                  aria-label={session ? `Akun ${session.name}` : "Masuk atau Daftar"}
                  className="hidden h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.09] px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-white/[0.16] focus-visible:outline-accent md:inline-flex"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  <span className="max-w-24 truncate">{session ? session.name.split(" ")[0] : "Masuk"}</span>
                  {session && <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />}
                </Link>
              )}

              {header.showCartButton && (
                <Link
                  to="/cart"
                  aria-label="Keranjang"
                  className="relative hidden h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-accent md:inline-flex"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  {count > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-white/20 bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                      {count}
                    </span>
                  )}
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Search + Filter Row */}
          {header.showSearchLink && (
            <form onSubmit={onSearchSubmit} className="flex items-center gap-2 pb-3 md:hidden">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-foreground/60"
                  aria-hidden="true"
                />
                <input
                  name="q"
                  type="search"
                  placeholder="Cari produk..."
                  aria-label="Cari produk"
                  className="h-10 w-full rounded-2xl border border-white/12 bg-white/[0.09] pl-10 pr-4 text-sm text-primary-foreground placeholder:text-primary-foreground/55 outline-none transition-colors focus:border-accent/60 focus:bg-white/[0.14] focus:ring-2 focus:ring-accent/25"
                />
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                aria-label="Filter dan urutkan produk"
                className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.09] text-primary-foreground transition-colors hover:bg-white/[0.16] focus-visible:outline-accent"
              >
                <MinimalFilterIcon className="h-4 w-4" />
                {hasActiveFilter && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      <ProductFilterSheet open={filterOpen} onOpenChange={setFilterOpen} initialValues={currentSearch} />
      <OrderListsSheet open={orderListsOpen} onOpenChange={setOrderListsOpen} />
    </header>
  );
}

export function SiteFooter() {
  const settings = useStorefrontSettings();
  const footer = settings.general.footer;
  const socials = [
    { label: "Instagram", href: footer.socialLinks.instagram },
    { label: "TikTok", href: footer.socialLinks.tiktok },
    { label: "Facebook", href: footer.socialLinks.facebook },
    { label: "YouTube", href: footer.socialLinks.youtube },
  ].filter((s) => s.href);

  return (
    <footer className="mt-20 px-4 pb-8">
      <div className="mx-auto max-w-7xl rounded-[28px] border border-border bg-card px-6 py-10 text-sm text-muted-foreground sm:px-10">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-2.5">
            {footer.logoType === "image" && footer.logoImageUrl ? (
              <img
                src={footer.logoImageUrl}
                alt={footer.logoText}
                height={32}
                className="h-8 w-auto object-contain"
              />
            ) : (
              <p className="font-display text-base font-bold text-foreground">{footer.logoText}</p>
            )}
            {footer.description && <p className="max-w-sm text-sm">{footer.description}</p>}
            {footer.address && (
              <p className="flex items-start gap-2 text-xs">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{footer.address}</span>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">Tautan</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 md:flex-col">
              {footer.links.map((n) => (
                <li key={n.id}>
                  <NavItem item={n} className="hover:text-foreground" />
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">Kontak &amp; Sosial</p>
            <div className="space-y-1.5 text-xs">
              {footer.email && (
                <a href={`mailto:${footer.email}`} className="flex items-center gap-2 hover:text-foreground">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {footer.email}
                </a>
              )}
              {footer.whatsapp && (
                <a
                  href={`https://wa.me/${footer.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:text-foreground"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp: +{footer.whatsapp}
                </a>
              )}
            </div>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="underline hover:text-foreground">
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-xs">
          <p>{footer.copyrightText}</p>
        </div>
      </div>
    </footer>
  );
}
