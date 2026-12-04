import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CreditCard, ExternalLink, MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { formatPrice } from "@/lib/format";
import { useStorefrontSettings } from "@/lib/storefront-settings";

export const LAST_ORDER_STORAGE_KEY = "javagadget-last-order-v1";

export type LastOrderSnapshot = {
  number: string;
  total: number;
  shippingTitle?: string | undefined;
  paymentUrl: string | null;
  customerName?: string | undefined;
  email?: string | undefined;
};

export const Route = createFileRoute("/checkout/payment")({
  head: () => ({
    meta: [
      { title: `Pembayaran | ${siteConfig.name}` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PaymentPage,
});

function PaymentPage() {
  const settings = useStorefrontSettings();
  const pay = settings.appearance.payment;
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
    ? `Halo ${settings.general.header.logoText}, saya ingin konfirmasi pembayaran untuk pesanan #${order.number} senilai ${formatPrice(order.total)}.`
    : `Halo ${settings.general.header.logoText}, saya ingin konfirmasi pembayaran pesanan saya.`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">{pay.pageTitle}</h1>
            {pay.subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{pay.subtitle}</p>}
          </div>
        </div>

        {order && (
          <div className="mt-6 rounded-xl border border-border bg-secondary/40 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">Nomor Pesanan</span>
              <span className="font-display font-bold text-foreground">#{order.number}</span>
            </div>
            {order.shippingTitle && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">Pengiriman</span>
                <span className="font-medium text-foreground">{order.shippingTitle}</span>
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
              <span className="text-muted-foreground">Total Tagihan</span>
              <span className="font-display text-lg font-bold text-foreground">{formatPrice(order.total)}</span>
            </div>
          </div>
        )}

        {pay.instructions && (
          <div className="mt-6 space-y-2">
            <h2 className="text-sm font-bold text-foreground">Langkah Pembayaran</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{pay.instructions}</p>
          </div>
        )}

        {pay.bankAccountsNote && (
          <div className="mt-5 rounded-xl border border-border bg-background p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Rekening Transfer</h2>
            <p className="mt-2 whitespace-pre-line text-sm font-medium text-foreground">{pay.bankAccountsNote}</p>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {order?.paymentUrl && (
            <a
              href={order.paymentUrl}
              className="btn-store inline-flex w-full items-center justify-center gap-2 bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-95"
            >
              {pay.payButtonLabel} <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          {pay.showWhatsAppConfirm && whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-store inline-flex w-full items-center justify-center gap-2 bg-accent px-6 text-sm font-bold text-accent-foreground transition-opacity hover:opacity-95"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {pay.whatsAppConfirmLabel}
            </a>
          )}

          <Link
            to="/checkout/success"
            className="btn-store inline-flex w-full items-center justify-center border border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            Saya sudah menyelesaikan pembayaran
          </Link>
        </div>
      </div>
    </div>
  );
}
