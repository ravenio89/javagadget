import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { formatPrice } from "@/lib/format";
import { useStorefrontSettings } from "@/lib/storefront-settings";
import { LAST_ORDER_STORAGE_KEY, type LastOrderSnapshot } from "./checkout.payment";

export const Route = createFileRoute("/checkout/success")({
  head: () => ({
    meta: [
      { title: `Pesanan Berhasil | ${siteConfig.name}` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SuccessPage,
});

function SuccessPage() {
  const settings = useStorefrontSettings();
  const suc = settings.appearance.success;
  const whatsapp = settings.general.footer.whatsapp || siteConfig.whatsapp;
  const [order, setOrder] = useState<LastOrderSnapshot | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
      if (raw) setOrder(JSON.parse(raw) as LastOrderSnapshot);
    } catch {
      setOrder(null);
    }
  }, []);

  const waMessage = order
    ? `Halo ${settings.general.header.logoText}, pesanan saya #${order.number} sudah berhasil dibuat.`
    : `Halo ${settings.general.header.logoText}, saya ingin mengecek status pesanan saya.`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-2xl border border-border bg-card p-6 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-foreground sm:text-3xl">{suc.pageTitle}</h1>
        {suc.subtitle && <p className="mt-2 text-sm text-muted-foreground">{suc.subtitle}</p>}

        {suc.showOrderSummary && order && (
          <div className="mt-6 rounded-xl border border-border bg-secondary/40 p-4 text-left text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Nomor Pesanan</span>
              <span className="font-display font-bold text-foreground">#{order.number}</span>
            </div>
            {order.customerName && (
              <div className="mt-2 flex justify-between gap-2">
                <span className="text-muted-foreground">Pemesan</span>
                <span className="font-medium text-foreground">{order.customerName}</span>
              </div>
            )}
            {order.shippingTitle && (
              <div className="mt-2 flex justify-between gap-2">
                <span className="text-muted-foreground">Kurir</span>
                <span className="font-medium text-foreground">{order.shippingTitle}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between gap-2 border-t border-border pt-2">
              <span className="text-muted-foreground">Total</span>
              <span className="font-display font-bold text-foreground">{formatPrice(order.total)}</span>
            </div>
          </div>
        )}

        {suc.message && (
          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{suc.message}</p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {suc.primaryCtaLabel && suc.primaryCtaHref && (
            <Link
              to={suc.primaryCtaHref as "/account"}
              className="btn-store inline-flex items-center justify-center bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-95"
            >
              {suc.primaryCtaLabel}
            </Link>
          )}
          {suc.secondaryCtaLabel && suc.secondaryCtaHref && (
            <Link
              to={suc.secondaryCtaHref as "/shop"}
              className="btn-store inline-flex items-center justify-center border border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              {suc.secondaryCtaLabel}
            </Link>
          )}
          {suc.showWhatsAppButton && whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-store inline-flex items-center justify-center gap-2 bg-accent px-6 text-sm font-bold text-accent-foreground"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Hubungi via WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
