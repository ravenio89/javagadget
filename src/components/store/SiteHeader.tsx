import { Link, useNavigate } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Search, ShoppingBag, SlidersHorizontal, User } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { cartCount } from "@/lib/cart-math";
import { useStorefrontSettings } from "@/lib/storefront-settings";
import type { NavLinkItem } from "@/lib/storefront-settings.schema";

function NavItem({ item, className }: { item: NavLinkItem; className: string }) {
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
    <Link to={item.href as "/shop"} className={className} activeProps={{ className: "text-foreground font-semibold" }}>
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

  function onSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    void navigate({ to: "/shop", search: { q: q || undefined } });
  }

  return (
    <header
      className={`${header.sticky ? "sticky top-0" : "relative"} z-40 border-b border-border/70 bg-background/92 backdrop-blur`}
    >
      {header.announcementEnabled && header.announcementText && (
        <div className="bg-primary px-4 py-2 text-center text-xs font-medium text-primary-foreground">
          {header.announcementLink ? (
            /^https?:\/\//i.test(header.announcementLink) ? (
              <a href={header.announcementLink} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {header.announcementText}
              </a>
            ) : (
              <Link to={header.announcementLink as "/shop"} className="underline underline-offset-2">
                {header.announcementText}
              </Link>
            )
          ) : (
            <span>{header.announcementText}</span>
          )}
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4">
        {/* Top Row: Brand, Desktop Nav, Origin Location Pill, Account & Cart */}
        <div className="flex h-16 items-center gap-4 md:gap-6">
          <Link to="/" className="flex shrink-0 items-center font-display text-lg font-bold tracking-tight sm:text-xl">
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

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 rounded-full bg-card p-1 text-sm font-medium lg:flex">
            {header.navLinks.map((n) => (
              <NavItem
                key={n.id}
                item={n}
                className="rounded-full px-3.5 py-1.5 text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
              />
            ))}
          </nav>

          {header.showSearchLink && (
            <form onSubmit={onSearchSubmit} className="hidden flex-1 items-center gap-2 md:flex lg:max-w-md lg:ml-auto">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  name="q"
                  type="search"
                  placeholder="Cari produk, kategori, merek..."
                  aria-label="Cari produk"
                  className="h-10 w-full rounded-xl bg-secondary/85 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:bg-card focus:ring-2 focus:ring-ring/20"
                />
              </div>
              <Link
                to="/shop"
                aria-label="Filter katalog produk"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/85 text-foreground transition-colors hover:bg-secondary"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </Link>
            </form>
          )}

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium text-foreground">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{siteConfig.origin.city}</span>
            </span>

            {header.showAccountButton && (
              <Link
                to="/account"
                aria-label={session ? `Akun ${session.name}` : "Masuk atau Daftar"}
                className="hidden h-10 items-center gap-2 rounded-xl bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary md:inline-flex"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-24 truncate">{session ? session.name.split(" ")[0] : "Masuk"}</span>
                {session && <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />}
              </Link>
            )}

            {header.showCartButton && (
              <Link
                to="/cart"
                aria-label="Keranjang"
                className="relative hidden h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {count > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">
                    {count}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search + Filter Row (matching reference mobile layout) */}
        {header.showSearchLink && (
          <form onSubmit={onSearchSubmit} className="flex items-center gap-2 pb-3 md:hidden">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                name="q"
                type="search"
                placeholder="Cari produk..."
                aria-label="Cari produk"
                className="h-11 w-full rounded-2xl bg-secondary/85 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:bg-card focus:ring-2 focus:ring-ring/20"
              />
            </div>
            <Link
              to="/shop"
              aria-label="Filter produk"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/85 text-foreground"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </Link>
          </form>
        )}
      </div>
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
